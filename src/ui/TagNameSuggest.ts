/** Shared note-type picker. A form owns one lazy metadata inventory and one native popup.
 * Browse and search use the same tag identities, filter preference and style painting. */
import {Notice, type App} from "obsidian";
import {KplexInputSuggest} from "../adapters/obsidian/KplexInputSuggest";
import {appendIcon, labelIconButton} from "../adapters/obsidian/KplexModal";
import {noteTypeTag} from "../core/graph/tagPaths";
import {nodeLabelFontSize} from "../core/plex/nodeGeometry";
import type {ColorValue} from "../core/contracts/colorValue";
import {NATIVE_NODE_PAINT, nodePaint, noteTypePreviewStyle} from "../index/style";
import type KplexPlugin from "../main";
import type {GraphPage, ResolvedNodeStyle} from "../types";
import {ColorScope} from "../adapters/obsidian/colorScope";
import {NodeTextContrastScope, nodeTextPaint} from "./nodeTextContrast";
import {cachedNoteTypeChoices, type CachedNoteTypeChoices} from "../adapters/obsidian/cachedNoteTypeChoices";

type NoteTypeChoice = {name: string; identity: string; parts: string[]; known: boolean};
type NoteTypeOption = {choice: NoteTypeChoice; depth: number; parents: {label: string; depth: number}[]; breadcrumb: string};
const filterButtons = new WeakMap<KplexPlugin, Set<() => void>>();

/** Deduplicate case variants, then order parents before their descendants. */
export function noteTypeChoices(pages: Iterable<Pick<GraphPage, "tags" | "noteType">>, configured: readonly string[], native?: CachedNoteTypeChoices): NoteTypeChoice[] {
  const choices = new Map<string, NoteTypeChoice>();
  const add = (value: string, known: boolean): void => {
    const name = noteTypeTag(value);
    if (!name) return;
    const identity = name.toLowerCase(), existing = choices.get(identity);
    if (!existing || known && !existing.known) choices.set(identity, {name, identity, parts: name.split("/"), known});
  };
  for (const page of pages) {
    for (const tag of page.tags) add(tag, false);
    if (page.noteType) add(page.noteType, true);
  }
  if (native) {
    for (const tag of native.tags) add(tag, false);
    for (const type of native.types) add(type, true);
  }
  for (const tag of configured) add(tag, true);
  return [...choices.values()].sort((a, b) => {
    for (let index = 0; index < Math.min(a.parts.length, b.parts.length); index++) {
      const order = a.parts[index].localeCompare(b.parts[index], undefined, {sensitivity: "accent"});
      if (order) return order;
    }
    return a.parts.length - b.parts.length;
  });
}

/** Browse in path order, with structural headings for ancestors without a selectable type.
 * Search aligns leaf matches and shows their path as context, including for duplicate leaves. */
export function noteTypeOptions(choices: readonly NoteTypeChoice[], query: string, typesOnly: boolean, limit: number): NoteTypeOption[] {
  const needle = query.trim().replace(/^#/, "").toLowerCase();
  const available = typesOnly ? choices.filter(choice => choice.known) : choices;
  if (needle) {
    const terms = needle.split(/\s+/);
    const ranked: NoteTypeChoice[][] = [[], [], [], []];
    for (const choice of available) {
      if (!terms.every(term => choice.identity.includes(term))) continue;
      const leaf = choice.parts[choice.parts.length - 1].toLowerCase();
      const rank = leaf === needle || choice.identity === needle ? 0 : leaf.startsWith(terms[0]) ? 1 : leaf.includes(terms[0]) ? 2 : 3;
      if (ranked[rank].length < limit) ranked[rank].push(choice);
      if (ranked[0].length === limit) break;
    }
    return ranked.flat().slice(0, limit).map(choice => ({choice, depth: 0, parents: [], breadcrumb: choice.parts.slice(0, -1).join(" / ")}));
  }
  const shown = new Set<string>();
  return available.slice(0, limit).map(choice => {
    const parents: NoteTypeOption["parents"] = [];
    let path = "";
    for (const [depth, label] of choice.parts.slice(0, -1).entries()) {
      path += `${path ? "/" : ""}${label.toLowerCase()}`;
      if (!shown.has(path)) {shown.add(path);parents.push({label, depth});}
    }
    shown.add(choice.identity);
    return {choice, depth: choice.parts.length - 1, parents, breadcrumb: ""};
  });
}

type NoteTypePickerEvents = {onPlainEnter?: (input: HTMLInputElement) => void; onChoose?: (value: string) => void};

export class TagNameSuggest extends KplexInputSuggest<NoteTypeOption> {
  /** Adapt real choices to Obsidian's native focus, keyboard and selection lifecycle. */
  constructor(app: App, private readonly input: HTMLInputElement, private readonly ownerId: string,
    private readonly events: NoteTypePickerEvents, private readonly picker: {
      suggestions: (query: string, limit: number) => Promise<NoteTypeOption[]>;
      render: (value: NoteTypeOption, element: HTMLElement) => void;
      closed: () => void;
      disposed: () => void;
    }) {
    super(app, input, true);
    this.limit = 200;
  }
  /** Return a bounded native list, waiting only for this form's first cold cache lookup. */
  getSuggestions(query: string): Promise<NoteTypeOption[]> {return this.picker.suggestions(query, this.limit);}

  /** Keep the popup associated with its originating form or panel. */
  renderSuggestion(value: NoteTypeOption, element: HTMLElement): void {
    element.dataset.fuzzyOwner = this.ownerId;
    this.picker.render(value, element);
  }
  /** Emit the committed input event before moving focus for a plain keyboard confirmation. */
  selectSuggestion(value: NoteTypeOption, event?: MouseEvent | KeyboardEvent): void {
    if (!this.input.isConnected || this.input.matches(":disabled")) return;
    this.acceptValue(value.choice.name);
    this.events.onChoose?.(value.choice.name);
    if (event && "key" in event && event.key === "Enter" && !event.isComposing && !event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey) this.events.onPlainEnter?.(this.input);
  }

  /** The next opening starts in browse mode and releases the previous popup's preview. */
  override close(): void {this.picker?.closed();super.close();}

  /** Retire the mounted field and cancel its pending cache lookup. */
  override dispose(): void {this.picker.disposed();super.dispose();}
}

/** Mount the same persisted filter and native popup in both native and React authored fields. */
export function bindNoteTypePicker(plugin: KplexPlugin, input: HTMLInputElement, button: HTMLButtonElement, ownerId: string,
  events: NoteTypePickerEvents = {}): TagNameSuggest {
  let candidates: Promise<NoteTypeChoice[]> | undefined;
  let disposed = false, lookup = 0;
  let browsing = true, refreshing = false;
  const typed = (): void => {if (!refreshing) browsing = false;};
  input.addEventListener("input", typed, true);
  let styles = new Map<string, ResolvedNodeStyle>();
  let preview: {element: HTMLElement; scope: ColorScope; contrast: NodeTextContrastScope} | undefined;
  let pendingColorScope = false, lookupRevision = 0;
  const disposePreview = (): void => {
    preview?.scope.dispose(); preview?.contrast.dispose(); preview = undefined;
  };
  const bindColors = (row: HTMLElement): void => {
    if (pendingColorScope) return;
    const owner = row.ownerDocument.defaultView, revision = lookupRevision;
    if (!owner) return;
    pendingColorScope = true;
    owner.queueMicrotask(() => {
      if (revision !== lookupRevision) return;
      pendingColorScope = false;
      const element = row.closest<HTMLElement>(".suggestion-container");
      if (!element?.isConnected) return;
      const colors: ColorValue[] = [];
      for (const style of styles.values()) for (const value of [style.backgroundColor, style.textColor, style.borderColor]) {
        if (value) colors.push(value);
      }
      const config = {preferences: plugin.settings.colorPreferences, references: colors, observeContext: true};
      if (preview?.element === element) preview.scope.update(config);
      else {
        disposePreview();
        const contrast = new NodeTextContrastScope(element);
        const scope = new ColorScope(element, config, {
          subscribeCss: onChange => {const ref = plugin.app.workspace.on("css-change", onChange); return () => plugin.app.workspace.offref(ref);},
          onChange: () => contrast.invalidate(),
        });
        preview = {element, scope, contrast};
      }
    });
  };
  const suggest = new TagNameSuggest(plugin.app, input, ownerId, events, {
    suggestions: async (query, limit) => {
      const ticket = ++lookup;
      const settings = plugin.settings;
      const search = browsing ? "" : query;
      candidates ??= (async () => {
        const owner = input.ownerDocument.defaultView;
        const native = owner && (plugin.index.isOnDemandMode() || !plugin.index.publicApiCoverage().complete)
          ? await cachedNoteTypeChoices(plugin.app, settings.noteTypeField, owner, () => !disposed && input.isConnected) : undefined;
        if (disposed || !input.isConnected) return [];
        return noteTypeChoices(plugin.index.allPages(), [...Object.keys(settings.tagNodeStyles), ...Object.keys(settings.noteTypeProperties)], native);
      })();
      const choices = await candidates;
      if (disposed || ticket !== lookup || !input.isConnected) return [];
      const options = noteTypeOptions(choices, search, plugin.settings.noteTypeSuggestionsOnly, limit);
      styles = new Map(options.map(({choice}) => [choice.name, noteTypePreviewStyle(choice.name, settings)]));
      return options;
    },
    render: ({choice, depth, parents, breadcrumb}, element) => {
      const style = styles.get(choice.name) ?? {};
      const paint = nodePaint(style);
      const textPaint = nodeTextPaint(style, paint, NATIVE_NODE_PAINT);
      if (parents.length) {
        element.addClass("kplex-note-type-with-parents");
        const headings = element.createDiv({cls: "kplex-note-type-parents", attr: {"aria-hidden": "true"}});
        for (const parent of parents) {
          const heading = headings.createDiv({cls: "kplex-note-type-parent", text: parent.label});
          heading.style.setProperty("--kplex-note-type-depth", String(Math.min(parent.depth, 8)));
        }
        // These labels locate the option in the tree. Selecting one must never commit a descendant.
        for (const name of ["pointerdown", "mousedown", "click"]) headings.addEventListener(name, event => {event.preventDefault();event.stopPropagation();});
      }
      const row = element.createDiv({cls: "kplex-note-type-option"});
      row.style.setProperty("--kplex-note-type-depth", String(Math.min(depth, 8)));
      row.createSpan({cls: "kplex-accessible-name", text: `#${choice.name}`});
      const badge = row.createSpan({cls: "kplex-note-type-badge", attr: {"aria-hidden": "true"}});
      badge.style.background = paint.background;
      badge.style.color = textPaint.color;
      if (textPaint.contrast) badge.setAttribute("data-kplex-auto-contrast", textPaint.contrast);
      badge.style.borderColor = paint.border;
      badge.style.borderWidth = `${style.strokeWidth ?? 1}px`;
      badge.style.borderStyle = style.strokeStyle === "dashed" || style.strokeStyle === "dotted" ? style.strokeStyle : "solid";
      if (style.fontSize) badge.style.fontSize = `${nodeLabelFontSize(style.fontSize, false, plugin.settings.baseFontSize)}px`;
      if (style.strokeShaprness === "sharp") badge.addClass("is-sharp");
      appendIcon(badge, style.icon || "tag");
      badge.createSpan({text: `${style.prefix ?? ""}${choice.parts[choice.parts.length - 1]}`});
      if (breadcrumb) row.createSpan({cls: "kplex-note-type-ancestors", text: breadcrumb, attr: {"aria-hidden": "true"}});
      bindColors(row);
    },
    closed: () => {browsing = true;lookup++;lookupRevision++;pendingColorScope = false;disposePreview();},
    disposed: () => {
      disposed = true;input.removeEventListener("input", typed, true);button.onclick = null;button.onmousedown = null;
      controls.delete(refresh);
      if (!controls.size) filterButtons.delete(plugin);
    },
  });
  const refresh = (): void => {
    const filtered = plugin.settings.noteTypeSuggestionsOnly;
    const label = plugin.translator(filtered ? "noteType.showAllTags" : "noteType.showKnownTypes");
    labelIconButton(button, label, filtered ? "funnel-x" : "funnel");
    button.setAttribute("aria-pressed", String(filtered));
  };
  const controls = filterButtons.get(plugin) ?? new Set<() => void>();
  controls.add(refresh);
  filterButtons.set(plugin, controls);
  // Keep the search draft and current popup when a pointer uses the filter button.
  button.onmousedown = event => event.preventDefault();
  button.onclick = () => {
    plugin.settings.noteTypeSuggestionsOnly = !plugin.settings.noteTypeSuggestionsOnly;
    for (const update of controls) update();
    input.focus();
    const owner = input.ownerDocument.defaultView;
    if (owner) {
      refreshing = true;
      input.dispatchEvent(new owner.Event("input", {bubbles: true}));
      refreshing = false;
    }
    void plugin.saveSettings(false, false).catch(() => new Notice(plugin.translator("styles.operation.notSaved")));
  };
  refresh();
  return suggest;
}
