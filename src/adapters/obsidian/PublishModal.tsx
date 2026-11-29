/** Native publication setup, review and folder export. */
import {getAllTags, type App, type ToggleComponent} from "obsidian";
import {useState} from "react";
import {createRoot, type Root} from "react-dom/client";
import {readPublicationProfiles, type PublicationProfiles} from "../../application/publish/profiles";
import {DEFAULT_PUBLISH_UUID_PROPERTY, isPublishPropertyName, MAX_PUBLISH_PROFILE_PROPERTIES, MAX_PUBLISH_PROFILE_RULES,
  parsePublishProfile, publicationMediaAllowed, type PublishProfile, type PublishRule, type PublishSelectionIssue} from "../../application/publish/selection";
import {offlineRuntimePath, readRuntimePack, RUNTIME_PACK_MAX_BYTES, type PublicationDigest, type RuntimePack} from "../../application/publish/runtimePack";
import {assemblePublicationSite} from "../../application/publish/sitePackage";
import {offlinePublicationFolder, offlinePublicationHtml, OfflinePublicationLimit} from "../../application/publish/offlinePackage";
import {normalizeFieldName} from "../../core/contracts/fieldName";
import {publicationNotePath} from "../../core/plex/publication";
import type {GraphIndex} from "../../index/GraphIndex";
import type {Translator} from "../../lang";
import {compassControls} from "../../lang/webPublication";
import type {KplexSettings} from "../../settings";
import {ActionTargetPicker, type ActionPickerItem} from "../../ui/ActionTargetPicker";
import {FuzzySearchInput, fuzzyFilterStrings} from "../../ui/FuzzySearchInput";
import {PredicateRuleEditor} from "../../ui/predicates/PredicateRuleEditor";
import {formActions, formField, formSelect, FormSetting, KplexModal} from "./KplexModal";
import {readCachedPropertyNames} from "./hiddenPropertyName";
import {createPublishSelection, type NativePublishSelection, type PublishSelectionPreview, type PublishUuidOutcome} from "./publishSelection";
import {capturePublishGraph, PublishGraphError} from "./publishGraph";
import {capturePublicationContent, inspectPublicationContent, PublicationContentError} from "./publishContent";
import {PublicationFolderError, writePublicationFolder, type PublicationDestination, type PublicationExportFormat,
  type PublicationOutputFile} from "./publishDestination";
import type {PublicationDrawingDiagnostic} from "./publishDrawing";
import {chooseDesktopPublicationFolder, openPublicationOutput, publicationOutputCanOpen} from "./publishNativeDestination";
import {loadOfficialRuntimePack} from "./publishRuntimeDownload";

type RuleGroup = "include" | "exclude";
type RuleKind = PublishRule["kind"];
const ruleKinds: readonly RuleKind[] = ["note", "folder", "tag", "predicate"];
const allVaultNotes = {kind: "folder", path: "/", recursive: true} as const;
const exampleCondition = 'note["Status"] == "Public"';
const conditionFields = ["note.property", "file.path", "file.folder", "file.tags", "file.extension"] as const;
type PublishPorts = Readonly<{
  translate: Translator; version: string; index: GraphIndex; revision: () => number;
  settings: () => KplexSettings; saveProfiles: (opening: unknown, next: PublicationProfiles, current: () => boolean) => Promise<boolean>;
  indexActivity: () => void;
  closed: () => void;
}>;
type PreviewContent = Awaited<ReturnType<typeof inspectPublicationContent>>;
type PreviewGraph = Awaited<ReturnType<typeof capturePublishGraph>>;
type Work = Readonly<{signal: AbortSignal; current: () => boolean}>;
type DrawingWarning = Readonly<{source: string; target?: string; drawing?: PublicationDrawingDiagnostic}>;

/** An inline picker keeps typed drafts separate from confirmed profile selections. */
function PublicationChoiceInput({label, placeholder, resultsOwnerId, getValues, onChange, exactPaths = false}: {
  label: string; placeholder: string; resultsOwnerId: string; getValues: () => readonly string[];
  onChange: (value: string) => void; exactPaths?: boolean;
}) {
  const [value, setValue] = useState("");
  /** Keep the outer native row aware of the last value without rebuilding the control. */
  const update = (next: string): void => {setValue(next);onChange(next);};
  return <FuzzySearchInput<string> value={value} onChange={update} onChoose={update} getKey={key => key} getLabel={choice => choice}
    getResults={query => fuzzyFilterStrings(getValues(), query, 24, {caseSensitiveIdentity: exactPaths})}
    placeholder={placeholder} ariaLabel={label} resultsOwnerId={resultsOwnerId} openResultsOnFocus
    floating floatingMode="viewport" combobox />;
}

/** A native modal keeps the editable profile separate from read-only review and consent. */
export class PublishModal extends KplexModal {
  readonly #selection;
  private opened = false;
  private generation = 0;
  private work: AbortController | null = null;
  private exporting = false;
  private phase: "setup" | "review" = "setup";
  private graphAudit: AbortSignal | null = null;
  private draft: PublishProfile;
  private opening: unknown;
  private profiles: PublicationProfiles | null;
  private review: PublishSelectionPreview | null = null;
  private ids: PublishUuidOutcome | null = null;
  private graph: PreviewGraph | null = null;
  private media: PreviewContent | null = null;
  private pack: RuntimePack | null = null;
  private packFilename = "";
  private approvedMedia = new Set<string>();
  private omitDrawings = false;
  private drawingFailure: DrawingWarning | null = null;
  private prepareAvailable = false;
  private confirmDelete = false;
  private setupEl: HTMLElement | null = null;
  private previewEl: HTMLElement | null = null;
  private outputActions: ReturnType<typeof formActions> | null = null;
  private actions: ReturnType<typeof formActions> | null = null;
  private statusEl: HTMLElement | null = null;
  private progressEl: HTMLProgressElement | null = null;
  private statusText = "";
  private picker: ActionTargetPicker<string> | null = null;
  private ruleRoots: Root[] = [];
  private propertyNames: readonly string[] | null = null;
  private revealOnExport = true;
  private lastDestination: {parent: PublicationDestination; folder: string; format: PublicationExportFormat} | null = null;

  /** Capture profile settings when invoked. Opening Publish never runs a graph or a vault scan. */
  constructor(app: App, private readonly ports: PublishPorts) {
    super(app);
    this.opening = ports.settings().publishProfiles;
    this.profiles = readPublicationProfiles(this.opening);
    this.draft = this.profiles?.profiles[0] ?? this.newProfile();
    this.#selection = createPublishSelection(app, {
      current: () => this.opened,
      createId: () => this.owner().crypto.randomUUID(),
      yield: () => this.yieldWork(),
    });
  }

  /** Always use the native form's current open document. */
  private owner() {
    const owner = this.contentEl.ownerDocument.defaultView;
    if (!owner || owner.closed) throw new Error("Publication owner retired");
    return owner;
  }

  /** Local draft identity never derives from a path, title or existing publishable UUID. */
  private newProfile(): PublishProfile {
    return {version: 1, id: this.owner().crypto.randomUUID(), title: "", entryPath: "", uuidProperty: DEFAULT_PUBLISH_UUID_PROPERTY,
      include: [], exclude: [], includePaths: [], excludePaths: [], properties: [], aliases: false, fullText: false, includeMedia: false, theme: true, drawingFormat: "svg"};
  }

  /** Render fields with the complete shared native layout and preserve edited controls during review. */
  override onOpen(): void {
    this.opened = true;
    this.setTitle(this.ports.translate("publish.title"));
    this.modalEl.addClasses(["kplex-publish-modal", "kplex-scroll-editor-modal"]);
    this.renderForm();
  }

  /** Retire async results, file readers, predicate controls and the exact captured review. */
  override onClose(): void {
    if (!this.opened) return;
    this.opened = false;
    this.generation++;
    this.work?.abort();
    this.work = null;
    this.exporting = false;
    this.graphAudit = null;
    this.ports.indexActivity();
    this.#selection.dispose();
    this.picker?.close();
    this.releaseRules();
    this.contentEl.replaceChildren();
    this.ports.closed();
  }

  /** Only explicitly approved graph preparation counts as foreground index work. */
  indexPreparationFocused(): boolean {
    const document = this.contentEl.ownerDocument;
    return this.opened && Boolean(this.graphAudit && !this.graphAudit.aborted) && document.visibilityState !== "hidden" && document.hasFocus();
  }

  /** Cancel in-flight work and retire review whenever the underlying private draft changes. */
  private update(patch: Partial<PublishProfile>): void {
    this.draft = {...this.draft, ...patch};
    this.retireReview();
    this.status(this.ports.translate("publish.unsaved"));
    this.renderReview();
  }

  /** Preserve per-file receipts only until another author action changes the review. */
  private retireReview(): void {
    this.generation++;
    this.work?.abort();
    this.work = null;
    this.exporting = false;
    this.#selection.invalidate();
    this.review = this.graph = this.media = null;
    this.ids = null;
    this.approvedMedia.clear();
    this.omitDrawings = false;
    this.drawingFailure = null;
    this.lastDestination = null;
    this.prepareAvailable = false;
  }

  /** Unmount shared predicate fields before replacing their host rows. */
  private releaseRules(): void {
    for (const root of this.ruleRoots.splice(0)) root.unmount();
  }

  /** Reuse native dropdown labels and host-owned picker behavior for profile and selection. */
  private renderForm(): void {
    const t = this.ports.translate;
    this.releaseRules();
    this.contentEl.replaceChildren();
    const sections = this.contentEl.createDiv({cls: "kplex-publish-sections"});
    const fields = this.setupEl = sections.createDiv({cls: "kplex-publish-fields"});
    this.previewEl = sections.createDiv({cls: "kplex-publish-review"});
    fields.createEl("h3", {text: t("publish.setupHeading")});
    fields.createEl("p", {text: t("publish.setupHelp")});
    formSelect(new FormSetting(fields).setName(t("publish.profile"))).addDropdown(control => {
      control.addOption("", t("publish.newProfile"));
      for (const profile of this.profiles?.profiles ?? []) control.addOption(profile.id, profile.title);
      control.setValue(this.profiles?.profiles.some(item => item.id === this.draft.id) ? this.draft.id : "").onChange(id => {
        this.retireReview();
        this.confirmDelete = false;
        this.draft = this.profiles?.profiles.find(item => item.id === id) ?? this.newProfile();
        this.status("");
        this.renderForm();
      });
    });
    new FormSetting(fields).setName(t("publish.name")).addText(input => input.setValue(this.draft.title).onChange(title => this.update({title})));
    new FormSetting(fields).setName(t("publish.entry")).setDesc(this.draft.entryPath).addButton(button => button.setButtonText(t("publish.choose"))
      .onClick(() => this.openEntryPicker(entryPath => {this.update({entryPath});this.renderForm();})));
    new FormSetting(fields).setName(t("publish.idProperty")).setDesc(t("publish.idPropertyHelp"))
      .addText(input => input.setValue(this.draft.uuidProperty).onChange(uuidProperty => this.update({uuidProperty})));
    this.renderRuleGroup(fields, "include");
    this.renderRuleGroup(fields, "exclude");
    this.renderProperties(fields);
    for (const [key, label] of [["aliases", "publish.aliases"], ["fullText", "publish.fullText"], ["theme", "publish.theme"]] as const) {
      new FormSetting(fields).setName(t(label)).addToggle(input => input.setValue(this.draft[key]).onChange(value => this.update({[key]: value})));
    }
    new FormSetting(fields).setName(t("publish.media")).setDesc(t("publish.mediaHelp"))
      .addToggle(input => input.setValue(this.draft.includeMedia).onChange(value => this.update({includeMedia: value})));
    formSelect(new FormSetting(fields).setName(t("publish.drawingFormat")).setDesc(t("publish.drawingFormatHelp")))
      .addDropdown(control => control.addOption("svg", t("publish.drawingSvg")).addOption("png", t("publish.drawingPng"))
        .setValue(this.draft.drawingFormat ?? "svg").onChange(value => {
          if (value === "svg" || value === "png") this.update({drawingFormat: value});
        }));
    const localActions = formActions(fields);
    localActions.addButton(button => button.setButtonText(t("publish.save")).setDisabled(!this.profiles).onClick(() => {void this.saveDraft(false);}));
    localActions.addButton(button => button.setButtonText(t("publish.duplicate")).setDisabled(!this.profiles).onClick(() => {
      this.update({id: this.owner().crypto.randomUUID()});this.renderForm();
    }));
    const saved = this.profiles?.profiles.some(item => item.id === this.draft.id);
    if (saved) localActions.addButton(button => button.setButtonText(t(this.confirmDelete ? "publish.deleteConfirm" : "publish.delete")).onClick(() => {
      if (this.confirmDelete) {void this.saveDraft(true);return;}
      this.confirmDelete = true;
      this.renderForm();
    }));
    this.outputActions = formActions(this.contentEl);
    this.outputActions.settingEl.addClass("kplex-publish-output-actions");
    const actions = this.actions = formActions(this.contentEl);
    this.statusEl = actions.descEl;
    this.statusEl.setAttribute("role", "status");
    this.statusEl.setText(this.statusText);
    this.progressEl = actions.infoEl.createEl("progress", {cls: "kplex-publish-progress", attr: {hidden: "", "aria-label": t("publish.exporting")}});
    this.renderReview();
  }

  /** Read property-name suggestions only from Obsidian's existing registry. */
  private cachedPropertyNames(): readonly string[] {
    return this.propertyNames ??= readCachedPropertyNames(this.app) ?? [];
  }

  /** Existing profile values stay editable, including values missing from the current metadata cache. */
  private renderProperties(container: HTMLElement): void {
    const t = this.ports.translate;
    const section = container.createDiv({cls: "kplex-publish-properties"});
    const row = formField(new FormSetting(section).setName(t("publish.properties")).setDesc(t("publish.propertiesHelp")));
    const root = createRoot(row.controlEl.createDiv());
    this.ruleRoots.push(root);
    let name = "";
    /** Filter approved names from suggestions without dropping an old stored allowlist. */
    const getValues = (): readonly string[] => {
      const excluded = new Set([this.draft.uuidProperty, ...this.draft.properties].map(normalizeFieldName));
      return this.cachedPropertyNames().filter(value => !excluded.has(normalizeFieldName(value)));
    };
    root.render(<PublicationChoiceInput label={t("publish.properties")} placeholder={t("publish.propertyNamePlaceholder")}
      resultsOwnerId={this.suggestionOwnerId} getValues={getValues} onChange={value => {name = value;}} />);
    row.addButton(button => button.setButtonText(t("publish.addProperty")).onClick(() => {
      const property = name.trim(), normal = normalizeFieldName(property);
      if (!isPublishPropertyName(property) || normal === normalizeFieldName(this.draft.uuidProperty)
        || this.draft.properties.some(value => normalizeFieldName(value) === normal)) {this.status(t("publish.propertyInvalid"));return;}
      if (this.draft.properties.length >= MAX_PUBLISH_PROFILE_PROPERTIES) {this.status(t("publish.scopeLimit"));return;}
      this.update({properties: [...this.draft.properties, property]});this.renderForm();
    }));
    for (const [index, property] of this.draft.properties.entries()) new FormSetting(section).setName(property)
      .addButton(button => button.setButtonText(t("publish.remove")).onClick(() => {
        this.update({properties: this.draft.properties.filter((_, position) => position !== index)});this.renderForm();
      }));
  }

  /** Use the same rule controls and native item selectors for inclusion and exclusion. */
  private renderRuleGroup(container: HTMLElement, group: RuleGroup): void {
    const t = this.ports.translate;
    const section = container.createDiv({cls: "kplex-publish-rules"});
    section.createEl("h3", {text: t(group === "include" ? "publish.include" : "publish.exclude")});
    if (group === "include") {
      section.createEl("p", {text: t("publish.includeHelp")});
      if (!this.draft.include.some(rule => rule.kind === "folder" && rule.path === "/" && rule.recursive)) {
        new FormSetting(section).addButton(button => button.setButtonText(t("publish.allVaultNotes")).onClick(() => {
          if (this.draft.include.length >= MAX_PUBLISH_PROFILE_RULES) {this.status(t("publish.scopeLimit"));return;}
          this.update({include: [...this.draft.include, allVaultNotes]});this.renderForm();
        }));
      }
    }
    for (const [index, rule] of this.draft[group].entries()) {
      const wholeVault = group === "include" && rule.kind === "folder" && rule.path === "/" && rule.recursive;
      const value = wholeVault ? t("publish.allVaultNotes") : rule.kind === "predicate" ? rule.expression : rule.kind === "tag" ? rule.tag : rule.path;
      const description = rule.kind === "folder" && rule.recursive ? t("publish.recursive") : t(`publish.${rule.kind}`);
      new FormSetting(section).setName(value).setDesc(description).addButton(button => button.setButtonText(t("publish.remove"))
        .onClick(() => {this.update({[group]: this.draft[group].filter((_, position) => position !== index)});this.renderForm();}));
    }
    let kind: RuleKind = "note", recursive = false, expression = "", conditionValid = false, value = "";
    const selections = new Map<Exclude<RuleKind, "predicate">, readonly string[]>();
    /** Capture suggestion paths only for the type the author is using. */
    const valuesFor = (type: Exclude<RuleKind, "predicate">): readonly string[] => {
      const existing = selections.get(type);
      if (existing) return existing;
      const {vault, metadataCache} = this.app;
      let values: readonly string[];
      if (type === "note") values = vault.getMarkdownFiles().map(file => file.path);
      else if (type === "folder") values = vault.getAllFolders(true).map(folder => folder.path);
      else {
        const tags = new Set<string>();
        for (const file of vault.getMarkdownFiles()) {
          const cache = metadataCache.getFileCache(file);
          if (cache) for (const tag of getAllTags(cache) ?? []) tags.add(tag);
        }
        values = [...tags].sort();
      }
      selections.set(type, values);
      return values;
    };
    const selectors = formSelect(new FormSetting(section).setName(t("publish.rule")));
    const details = formField(new FormSetting(section));
    const detailsRoot = createRoot(details.controlEl.createDiv());
    this.ruleRoots.push(detailsRoot);
    const folder = new FormSetting(section).setName(t("publish.recursive")).addToggle(input => input.onChange(choice => {recursive = choice;}));
    /** Keep the selected type and its input directly above Add rule. */
    const renderDetails = (): void => {
      folder.settingEl.hidden = kind !== "folder";
      if (kind === "predicate") {
        details.setName(t("publish.conditionLabel")).setDesc(t("publish.conditionHelp"));
        details.descEl.createEl("code", {text: exampleCondition});
        detailsRoot.render(<PredicateRuleEditor initial={expression} translate={t} allowedFields={conditionFields}
          suggestions={{
            properties: this.cachedPropertyNames(), tags: valuesFor("tag"), folders: valuesFor("folder"), noteTypes: [],
          }} onValidityChange={valid => {conditionValid = valid;}} onChange={source => {expression = source;}} />);
      } else {
        const type = kind;
        const label = t(type === "note" ? "publish.ruleNote" : type === "folder" ? "publish.ruleFolder" : "publish.ruleTag");
        details.setName(label).setDesc("");
        detailsRoot.render(<PublicationChoiceInput key={type} label={label} placeholder={t("publish.ruleTargetPlaceholder")}
          getValues={() => valuesFor(type)} exactPaths={type !== "tag"} resultsOwnerId={this.suggestionOwnerId}
          onChange={next => {value = next;}} />);
      }
    };
    selectors.addDropdown(control => {
      for (const option of ruleKinds) control.addOption(option, t(`publish.${option}`));
      control.onChange(next => {
        kind = next as RuleKind;value = "";conditionValid = false;renderDetails();
      });
    });
    renderDetails();
    new FormSetting(section).addButton(button => button.setButtonText(t("publish.add")).onClick(() => {
      if (this.draft[group].length >= MAX_PUBLISH_PROFILE_RULES) {this.status(t("publish.scopeLimit"));return;}
      const add = (rule: PublishRule): void => {this.update({[group]: [...this.draft[group], rule]});this.renderForm();};
      if (kind === "predicate") {
        const source = expression.trim();
        if (!source || !conditionValid) {
          this.status(t("publish.conditionInvalid"));details.controlEl.querySelector<HTMLElement>("input, textarea")?.focus();return;
        }
        add({kind, expression: source});
        return;
      }
      const target = kind === "tag" ? value.trim() : value;
      if (!target) {this.status(t("publish.ruleValueMissing"));return;}
      if (kind === "tag") {
        if (!/^#?[^\s#,]{1,128}$/.test(target)) {this.status(t("publish.ruleValueMissing"));return;}
        add({kind, tag: target});
      } else if (kind === "folder") {
        if (target !== "/" && !this.app.vault.getFolderByPath(target)) {this.status(t("publish.missingRuleTarget"));return;}
        add({kind, path: target, recursive});
      } else {
        if (!this.app.vault.getFileByPath(target) || !target.toLowerCase().endsWith(".md")) {this.status(t("publish.missingRuleTarget"));return;}
        add({kind, path: target});
      }
    }));
  }

  /** Capture candidate paths only when the author opens an actual native search picker. */
  private openEntryPicker(select: (value: string) => void): void {
    this.picker?.close();
    const items: ActionPickerItem<string>[] = this.app.vault.getMarkdownFiles()
      .map(file => ({label: file.basename, detail: file.path, value: file.path, icon: "file-text"}));
    const picked = new ActionTargetPicker(this.app, items, this.ports.translate("publish.choose"), value => {
      if (this.opened) select(value);
    }, () => {if (this.picker === picked) this.picker = null;});
    this.picker = picked;
    picked.open();
  }

  /** Persist only profile settings through the host's existing serialized write owner. */
  private async saveDraft(remove: boolean): Promise<void> {
    if (this.work || !this.profiles) return;
    const t = this.ports.translate;
    let committed: PublishProfile;
    try {committed = remove ? this.draft : parsePublishProfile(this.draft);} catch {this.status(t("publish.invalid"));return;}
    const rows = [...this.profiles.profiles.filter(profile => profile.id !== committed.id), ...(remove ? [] : [committed])];
    if (rows.length > 100) {this.status(t("publish.scopeLimit"));return;}
    const next: PublicationProfiles = {version: 1, profiles: rows};
    const generation = this.generation;
    try {
      const saved = await this.ports.saveProfiles(this.opening, next, () => this.opened && generation === this.generation);
      if (!this.opened) return;
      if (!saved) {this.status(t("publish.stale"));return;}
      this.opening = this.ports.settings().publishProfiles;
      this.profiles = readPublicationProfiles(this.opening);
      this.confirmDelete = false;
      if (remove && generation === this.generation) {this.retireReview();this.draft = this.newProfile();this.renderForm();}
      else if (generation === this.generation) this.renderForm();
      this.status(t("publish.saved"));
    } catch {this.status(t("publish.failed"));}
  }

  /** Work ownership fences every asynchronous command, including cancellation and draft edits. */
  private async run(task: (work: Work) => Promise<void>, initial?: string): Promise<void> {
    if (!this.opened || this.work) return;
    const t = this.ports.translate, controller = new (this.owner().AbortController)(), generation = this.generation;
    this.work = controller;
    delete this.contentEl.dataset.publishDrawingDiagnostic;
    const current = (): boolean => this.opened && !controller.signal.aborted && generation === this.generation;
    this.status(initial ?? t("publish.working"));this.updateActions();
    try {await task({current, signal: controller.signal});}
    catch (error) {
      if (current() && error instanceof PublicationContentError && error.drawing) {
        this.contentEl.dataset.publishDrawingDiagnostic = `${error.drawing.phase}:${error.drawing.stage}`;
      }
      if (current() && error instanceof PublicationContentError && error.reason === "drawing-unsupported") {
        this.drawingFailure = {source: error.path ?? "", target: error.target, drawing: error.drawing};
      }
      if (current()) this.status(error instanceof PublishGraphError ? t(error.reason === "stale" ? "publish.stale" : error.reason === "limit" ? "publish.scopeLimit" : "publish.unavailable")
        : error instanceof PublicationFolderError ? t(error.reason === "unavailable" ? "publish.destinationUnavailable" : "publish.destinationFailed")
        : error instanceof PublicationContentError && error.reason === "drawing-unsupported" ? t("publish.drawing") : t("publish.failed"));
    } finally {
      if (this.work === controller) {
        this.work = null;this.exporting = false;this.clearProgress();
      }
      if (this.opened) this.renderReview();
    }
  }

  /** Only use the owning window's SHA-256 implementation, with no remote runtime sources. */
  private digest(): PublicationDigest {
    const subtle = this.owner().crypto.subtle;
    return async bytes => Array.from(new Uint8Array(await subtle.digest("SHA-256", bytes)), byte => byte.toString(16).padStart(2, "0")).join("");
  }

  /** File input grants inert bytes for this modal, subject to strict format and version validation. */
  private async importPack(file: File | undefined): Promise<void> {
    if (!file || this.work) return;
    const t = this.ports.translate;
    await this.run(async work => {
      try {
        if (file.size > RUNTIME_PACK_MAX_BYTES * 2) throw Error("Runtime pack too large");
        const contents = await file.text();
        if (work.current()) await this.admitPack(JSON.parse(contents), file.name, work);
      } catch {if (work.current()) this.status(t("publish.packInvalid"));}
    });
  }

  /** The fetched asset and local file must pass the identical compatibility checks. */
  private async admitPack(value: unknown, filename: string, work: Work): Promise<void> {
    const t = this.ports.translate;
    const pack = await readRuntimePack(value, this.ports.version, this.digest(), work.signal);
    if (!work.current()) return;
    this.pack = pack;
    this.packFilename = filename;
    this.status(pack.files.some(file => file.path === offlineRuntimePath) ? t("publish.packReady") : t("publish.packHostedOnly"));
  }

  /** Download a version-pinned runtime only in response to the author's explicit action. */
  private async downloadPack(): Promise<void> {
    const t = this.ports.translate, version = this.ports.version;
    await this.run(async work => {
      try {
        const pack = await loadOfficialRuntimePack(this.owner(), version, work.signal);
        if (work.current()) await this.admitPack(pack, `kplex-web-runtime-${version}.json`, work);
      } catch {if (work.current()) this.status(t("publish.packDownloadFailed"));}
    }, t("publish.packDownloading"));
  }

  /** Resolve the exact selection and detached graph only for the current reviewed profile. */
  private async preview(allowPreparation = false): Promise<void> {
    if (this.work) return;
    const t = this.ports.translate;
    if (!this.draft.include.length && !this.draft.includePaths.length) {this.status(t("publish.selectNotes"));return;}
    let profile: PublishProfile;
    try {profile = parsePublishProfile(this.draft);} catch {this.status(t("publish.invalid"));return;}
    this.retireReview();
    const opening = this.phase === "setup";
    this.phase = "review";
    this.renderReview();
    if (opening) this.previewEl?.querySelector("h3")?.focus();
    await this.run(async work => {
      const review = await this.#selection.preview(profile, work.current);
      if (!work.current()) return;
      this.review = review;
      this.status(review.issues.length ? this.issueText(review.issues[0]) : "");
      if (!review.reviewId || review.changes.length) return;
      const scope = this.#selection.capture(review.reviewId);
      if (!scope) {this.status(t("publish.stale"));return;}
      let graph: PreviewGraph;
      try {graph = await this.captureGraph(scope, work.signal, allowPreparation);}
      catch (error) {
        if (error instanceof PublishGraphError && error.reason === "approval") {this.prepareAvailable = true;this.status(t("publish.prepareHelp"));return;}
        throw error;
      }
      if (!work.current()) return;
      if (!graph.isCurrent()) {this.status(t("publish.stale"));return;}
      this.graph = graph;
      const notes = new Map(review.identities.map(({path, id}) => [path, id]));
      const media = await inspectPublicationContent({app: this.app, notes, current: graph.isCurrent, signal: work.signal,
        drawingFormat: profile.drawingFormat, mediaAllowed: file => publicationMediaAllowed(profile, file.path), yieldWork: () => this.yieldWork()});
      if (work.current()) {this.media = media;this.status("");}
    });
  }

  /** A graph request always uses the exact selection lease and host configuration revision. */
  private async captureGraph(scope: NativePublishSelection, signal: AbortSignal, allowPreparation: boolean): Promise<PreviewGraph> {
    if (allowPreparation) {this.graphAudit = signal;this.ports.indexActivity();}
    try {
      return await capturePublishGraph({app: this.app, index: this.ports.index, settings: this.ports.settings, revision: this.ports.revision,
        owner: this.owner(), document: this.contentEl.ownerDocument, scope, signal, allowPreparation});
    } finally {
      if (this.graphAudit === signal) {this.graphAudit = null;this.ports.indexActivity();}
    }
  }

  /** `Apply these note IDs` is the only write authority and consumes the exact review once. */
  private async applyIds(): Promise<void> {
    const review = this.review, reviewId = review?.reviewId;
    if (!reviewId || !review?.changes.length) return;
    const generation = this.generation;
    await this.run(async ({current}) => {
      const result = await this.#selection.applyIds(reviewId, true, current);
      if (!this.opened || this.generation !== generation) return;
      this.review = null;
      this.ids = result;
      this.status(this.ports.translate("publish.idsApplied"));
    });
  }

  /** Ask for a destination from the click, then write only fully reviewed files. */
  private async exportSite(format: PublicationExportFormat): Promise<void> {
    const {graph, review, pack} = this;
    const t = this.ports.translate;
    if (!graph || !review?.reviewId || !pack || !this.media) return;
    const scope = this.#selection.capture(review.reviewId);
    if (!scope || !graph.isCurrent()) {this.status(t("publish.stale"));this.renderReview();return;}
    const approved = new Set(review.profile.includeMedia ? this.approvedMedia : []), allowUnsupportedDrawings = this.omitDrawings;
    await this.run(async work => {
      const owner = this.owner();
      const folder = await chooseDesktopPublicationFolder(owner);
      if (!work.current()) return;
      if (!folder) {this.status(t("publish.exportCancelled"));return;}
      this.exporting = true;
      this.lastDestination = null;
      this.status(t("publish.exporting"));this.updateActions();
      const live = (): boolean => work.current() && graph.isCurrent();
      if (!live()) {this.status(t("publish.stale"));return;}
      const document = this.contentEl.ownerDocument;
      const notes = new Map(review.identities.map(({path, id}) => [path, id]));
      const content = await capturePublicationContent({app: this.app, ownerDocument: document, notes, current: live, signal: work.signal,
        drawingFormat: review.profile.drawingFormat,
        onProgress: (done, total) => {if (live()) this.showProgress(t("publish.convertingProgress", {done, total}), done, total);},
        approvedMedia: approved, allowUnsupportedDrawings, mediaAllowed: file => publicationMediaAllowed(review.profile, file.path), yieldWork: () => this.yieldWork()});
      const current = (): boolean => live() && content.isCurrent();
      if (!current() || !scope.files.every(scope.fileIsCurrent)) {this.status(t("publish.stale"));return;}
      const encoder = new TextEncoder();
      const files = [...content.notes].map(([id, note]) => ({path: publicationNotePath(id), bytes: encoder.encode(note.html)})).concat(content.assets);
      const search = review.profile.fullText ? [...content.notes].map(([id, note]) => ({id, text: note.text.slice(0, 100_000)})) : undefined;
      const assetPaths = new Map(content.assets.map(asset => [notes.get(asset.sourcePath), asset.path]));
      const nodes = graph.nodes.map(node => ({...node, asset: assetPaths.get(node.id)}));
      this.showProgress(t("publish.preparingFiles"));
      const site = await assemblePublicationSite({...graph, nodes}, files, pack, {digest: this.digest(), current, signal: work.signal,
        theme: graph.theme, search, previewHint: compassControls.insecure});
      const yieldWork = (): Promise<void> => this.yieldWork();
      let outputs: readonly PublicationOutputFile[];
      try {
        const offline = {digest: this.digest(), current, signal: work.signal, yieldWork, licensesLabel: compassControls.licenses,
          /** Encode local bytes in the modal's owning native window. */
          base64: (bytes: Uint8Array<ArrayBuffer>) => owner.btoa(String.fromCharCode(...bytes))};
        if (format === "offline") outputs = [{path: "index.html", parts: await offlinePublicationHtml(site, pack, offline)}];
        else {
          const files = format === "offline-folder" ? await offlinePublicationFolder(site, pack, offline) : site.files;
          outputs = files.map(({path, bytes}) => ({path, parts: [bytes]}));
        }
      } catch (error) {
        if (!(error instanceof OfflinePublicationLimit)) throw error;
        this.status(t("publish.scopeLimit"));
        return;
      }
      if (!current()) {this.status(t("publish.stale"));return;}
      this.showProgress(t("publish.writingProgress", {done: 0, total: outputs.length}), 0, outputs.length);
      const destination = await writePublicationFolder(folder, graph.title, format, outputs, work.signal, current, (done, total) => {
        if (current()) this.showProgress(t("publish.writingProgress", {done, total}), done, total);
      });
      if (work.current()) {
        this.lastDestination = {parent: folder, folder: destination, format};
        this.exporting = false;
        this.clearProgress();this.updateActions();
        this.status(t(format === "site" ? "publish.exportSiteComplete" : "publish.exportOfflineComplete", {folder: destination}));
        if (this.revealOnExport && publicationOutputCanOpen(folder)) await this.openOutput("folder");
      }
    }, t("publish.choosingFolder"));
  }

  /** Keep native progress measurable and status readable even for assistive technology. */
  private showProgress(message: string, done?: number, total?: number): void {
    if (done !== undefined && total && done !== total && done % Math.max(1, Math.floor(total / 100)) !== 0) return;
    if (this.progressEl) {
      this.progressEl.hidden = false;
      if (done === undefined || !total) this.progressEl.removeAttribute("value");
      else {this.progressEl.max = total;this.progressEl.value = done;}
      this.progressEl.setAttribute("aria-valuetext", message);
    }
    this.status(message);
  }

  /** Previous work leaves no progress indicator behind. */
  private clearProgress(): void {if (this.progressEl) this.progressEl.hidden = true;}

  /** Keep local-only issue labels near debug paths, away from every exported file. */
  private issueText(issue: PublishSelectionIssue): string {
    const t = this.ports.translate;
    return t(issue.code === "metadata-unavailable" ? "publish.metadata" : issue.code === "uuid-conflict" || issue.code === "unsupported-uuid-value" ? "publish.conflict"
      : issue.code === "entry-not-selected" ? "publish.entryExcluded"
      : issue.code === "missing-folder" || issue.code === "missing-note" ? "publish.missingRuleTarget"
      : issue.code === "invalid-predicate" || issue.code === "unavailable-predicate" ? "publish.conditionInvalid"
      : issue.code === "limit" ? "publish.scopeLimit" : issue.code === "stale" ? "publish.stale" : "publish.invalid");
  }

  /** Show exactly what the review covers and keep every consent action distinct. */
  private renderReview(): void {
    const root = this.previewEl, t = this.ports.translate;
    if (!root) return;
    root.hidden = this.phase === "setup";
    if (this.setupEl) this.setupEl.hidden = this.phase === "review";
    root.replaceChildren();
    if (root.hidden) {this.updateActions();return;}
    root.createEl("h3", {text: t("publish.previewHeading"), attr: {tabindex: "-1"}});
    root.createEl("p", {text: t("publish.publicWarning")});
    if (this.ids) this.renderList(root, t("publish.ids"), this.ids.receipts.map(({path, state}) => `${path} · ${state}`));
    const {review, graph, media} = this;
    if (review) {
      this.renderList(root, `${t("publish.notes")} · ${review.selectedPaths.length}`, review.selectedPaths);
      if (review.issues.length) this.renderList(root, t("publish.contentWarning"), review.issues.map(issue => [this.issueText(issue), issue.path].filter(Boolean).join(" ")));
      if (review.changes.length) {
        this.renderList(root, `${t("publish.ids")} · ${review.changes.length}`,
          review.changes.map(({path, property, before, after}) => `${path} · ${property} · ${before === undefined ? "∅" : JSON.stringify(before)} → ${after}`));
        if (review.reviewId) new FormSetting(root).setDesc(t("publish.idsPending")).addButton(button => button
          .setButtonText(t("publish.applyIds")).setCta().setDisabled(Boolean(this.work)).onClick(() => {void this.applyIds();}));
      }
    }
    if (this.prepareAvailable) new FormSetting(root).setDesc(t("publish.prepareHelp")).addButton(button => button.setButtonText(t("publish.prepare"))
      .setCta().setDisabled(Boolean(this.work)).onClick(() => {void this.preview(true);}));
    if (graph) new FormSetting(root).setName(t("publish.relations")).setDesc(String(graph.relations.length));
    if (media && review) {
      const other = media.warnings.filter(warning => warning.code !== "drawing-unsupported");
      if (other.length) this.renderList(root, t("publish.contentWarning"), other.map(warning => `${warning.source}${warning.target ? ` · ${warning.target}` : ""}`));
      const drawingReview = root.createDiv();
      this.renderDrawingWarnings(drawingReview);
      if (review.profile.includeMedia && media.assets.length) {
        const assets = root.createEl("details", {cls: "kplex-publish-list"});
        assets.open = true;
        assets.createEl("summary", {text: `${t("publish.assets")} · ${media.assets.length}`});
        assets.createEl("p", {text: t("publish.mediaWarning")});
        const selections = new Map<string, ToggleComponent>();
        /** Both bulk choices change the exact set used by individual switches. */
        const selectAll = (selected: boolean): void => {
          for (const [path, control] of selections) {
            control.setValue(selected);
            this.selectAttachment(path, selected);
          }
          this.renderDrawingWarnings(drawingReview);
          this.updateActions();
        };
        formActions(assets)
          .addButton(button => button.setButtonText(t("publish.selectAllAttachments")).onClick(() => selectAll(true)))
          .addButton(button => button.setButtonText(t("publish.selectNoAttachments")).onClick(() => selectAll(false)));
        for (const {path, bytes} of media.assets) new FormSetting(assets).setName(path).setDesc(new Intl.NumberFormat().format(bytes) + " B")
          .addToggle(input => {
            selections.set(path, input);
            input.setValue(this.approvedMedia.has(path)).onChange(value => {
              this.selectAttachment(path, value);
              this.renderDrawingWarnings(drawingReview);
              this.updateActions();
            });
          });
      }
      if (review.profile.includeMedia && !media.assets.length) root.createEl("p", {text: t("publish.noMedia")});
    }
    if (this.hasReadyPreview()) this.renderRuntimePack(root);
    this.updateActions();
  }

  /** Review only the admitted asset paths the author explicitly checks. */
  private selectAttachment(path: string, selected: boolean): void {
    if (selected) {
      this.approvedMedia.add(path);
      if (this.drawingFailure?.target === path && this.drawingFailure.drawing?.stage === "dependency-approval") this.drawingFailure = null;
    } else this.approvedMedia.delete(path);
  }

  /** A drawing blocked by a known dependency remains distinct from ordinary omitted links. */
  private drawingWarnings(): DrawingWarning[] {
    const media = this.media;
    if (!media) return [];
    const warnings: DrawingWarning[] = media.warnings.filter(warning => warning.code === "drawing-unsupported" && warning.blocking);
    for (const {path, requiredBy} of media.assets) if (!this.approvedMedia.has(path)) {
      for (const source of requiredBy ?? []) warnings.push({source, target: path, drawing: {phase: "review", stage: "dependency-approval"}});
    }
    if (this.drawingFailure !== null) warnings.push(this.drawingFailure);
    return warnings;
  }

  /** Explain the actionable issue without exposing companion errors or scene contents. */
  private drawingWarningText({source, target, drawing}: DrawingWarning): string {
    const t = this.ports.translate, stage = drawing?.stage;
    const reason = t(stage === "dependency-approval" ? "publish.drawingApprovalNeeded"
      : stage === "dependency-unavailable" || stage === "image" && target ? "publish.drawingAttachmentUnavailable"
      : stage === "bridge" ? "publish.drawingCompanionUnavailable"
      : stage === "template" ? "publish.drawingSavedFileNeeded"
      : drawing?.phase === "review" ? "publish.drawingContentUnsupported" : "publish.drawingConversionFailed");
    return [source, target, reason].filter(Boolean).join(" · ");
  }

  /** Explain each drawing problem with its associated omission decision in the same visible block. */
  private renderDrawingWarnings(container: HTMLElement): void {
    const t = this.ports.translate;
    container.replaceChildren();
    const warnings = this.drawingWarnings();
    if (warnings.length) {
      container.createEl("h3", {text: t("publish.drawingWarningHeading")});
      container.createEl("p", {text: t("publish.drawingWarningHelp")});
      const list = container.createEl("ul");
      for (const text of new Set(warnings.map(warning => this.drawingWarningText(warning)))) list.createEl("li", {text});
      new FormSetting(container).setName(t("publish.drawingsOmit")).addToggle(control => control.setValue(this.omitDrawings).onChange(value => {
        this.omitDrawings = value;this.updateActions();
      }));
    }
  }

  /** Show source, expected filename and verification state next to the pack chooser. */
  private renderRuntimePack(root: HTMLElement): void {
    const t = this.ports.translate;
    const filename = `kplex-web-runtime-${this.ports.version}.json`;
    root.createEl("h3", {text: t("publish.exportHeading")});
    root.createEl("p", {text: t("publish.exportHelp")});
    new FormSetting(root).setName(t("publish.revealOnExport")).addToggle(control => control.setValue(this.revealOnExport)
      .onChange(value => {this.revealOnExport = value;}));
    if (!this.pack || !this.pack.offlineFolder) {
      new FormSetting(root).setDesc(t("publish.packDownloadHelp")).addButton(button => {
        button.setButtonText(t("publish.packDownload")).setDisabled(Boolean(this.work)).onClick(() => {void this.downloadPack();});
        if (!this.pack) button.setCta();
      });
    }
    const pack = formSelect(new FormSetting(root).setName(t("publish.pack")).setDesc(
      this.pack ? t("publish.packFile", {filename: this.packFilename}) : t("publish.packHelp")));
    const fileInput = pack.controlEl.createEl("input", {attr: {type: "file", accept: ".json", "aria-label": t("publish.pack"), hidden: ""}});
    fileInput.addEventListener("change", () => {void this.importPack(fileInput.files?.[0]);});
    pack.addButton(button => button.setButtonText(t("publish.choose")).onClick(() => fileInput.click()));
    if (this.pack && !this.pack.files.some(file => file.path === offlineRuntimePath)) {
      root.createEl("p", {text: t("publish.packHostedOnly")});
    } else if (this.pack && !this.pack.offlineFolder) {
      root.createEl("p", {text: t("publish.packOfflineFolderUnavailable")});
    }
    if (!this.pack || !this.pack.offlineFolder) root.createEl("p", {text: t("publish.packBuildHint", {filename})});
  }

  /** Put the completed destination's local actions beside the fixed export footer. */
  private renderCompletion(): void {
    const destination = this.lastDestination, controls = this.outputActions;
    if (!controls) return;
    controls.controlEl.replaceChildren();
    const canOpen = !this.work && !!destination && publicationOutputCanOpen(destination.parent);
    controls.settingEl.hidden = !canOpen;
    if (!canOpen) return;
    const t = this.ports.translate;
    controls.addButton(button => button.setButtonText(t("publish.showExportFolder")).onClick(() => {void this.openOutput("folder");}));
    if (destination.format !== "site") controls.addButton(button => button.setButtonText(t("publish.openOffline")).onClick(() => {void this.openOutput("index");}));
  }

  /** Send only the last successfully written destination to the local desktop reveal capability. */
  private async openOutput(target: "folder" | "index"): Promise<void> {
    const state = this.lastDestination;
    if (!state) return;
    const opened = await openPublicationOutput(state.parent, state.folder, target).catch(() => false);
    if (!opened && this.lastDestination === state) {
      const t = this.ports.translate;
      const complete = t(state.format === "site" ? "publish.exportSiteComplete" : "publish.exportOfflineComplete", {folder: state.folder});
      this.status(complete + " " + t("publish.outputOpenFailed"));
    }
  }

  /** Large reviews render their exact list only when the author opens the disclosure. */
  private renderList(parent: HTMLElement, title: string, items: readonly string[]): void {
    const details = parent.createEl("details", {cls: "kplex-publish-list"});
    details.createEl("summary", {text: title});
    details.addEventListener("toggle", () => {
      if (!details.open || details.querySelector("ul")) return;
      const list = details.createEl("ul");
      for (const item of items) list.createEl("li", {text: item});
    });
  }

  /** Navigation exposes only actions appropriate to the current phase. */
  private updateActions(): void {
    const actions = this.actions, t = this.ports.translate;
    if (!actions) return;
    this.renderCompletion();
    actions.controlEl.replaceChildren();
    if (this.work) {
      if (this.exporting && !this.work.signal.aborted) actions.addButton(button => button.setButtonText(t("publish.cancelWork")).onClick(() => {
        this.work?.abort();this.status(t("publish.exportCancelled"));this.updateActions();
      }));
      return;
    }
    if (this.phase === "review") actions.addButton(button => button.setButtonText(t("publish.editSelection")).onClick(() => {
      this.retireReview();this.phase = "setup";this.status("");this.renderReview();
      this.setupEl?.querySelector<HTMLElement>("select")?.focus();
    }));
    if (this.phase === "review" && this.hasReadyPreview()) {
      if (!this.pack || !this.canExport()) return;
      actions.addButton(button => button.setButtonText(t("publish.export")).setCta().onClick(() => {void this.exportSite("site");}));
      if (this.pack.offlineFolder) actions.addButton(button => button.setButtonText(t("publish.exportOfflineFolder")).onClick(() => {void this.exportSite("offline-folder");}));
      if (this.pack.files.some(file => file.path === offlineRuntimePath)) {
        actions.addButton(button => button.setButtonText(t("publish.exportOffline")).onClick(() => {void this.exportSite("offline");}));
      }
      return;
    }
    if ((this.review?.reviewId && this.review.changes.length) || this.prepareAvailable) return;
    actions.addButton(button => button.setButtonText(t("publish.preview")).setCta().onClick(() => {void this.preview();}));
  }

  /** Reviewed resources become exportable only while their exact source scope is current. */
  private hasReadyPreview(): boolean {return Boolean(this.review?.reviewId && this.media && this.graph?.isCurrent());}

  /** Unresolved drawing problems require an explicit authorized omission before export. */
  private canExport(): boolean {return this.hasReadyPreview() && (this.omitDrawings || this.drawingWarnings().length === 0);}

  /** One shared footer owns local status and action spacing. */
  private status(text: string): void {
    if (!this.opened) return;
    this.statusText = text;
    this.statusEl?.setText(text);
  }

  /** Yield archive work in its owning native window. */
  private yieldWork(): Promise<void> {return new Promise(resolve => this.owner().setTimeout(resolve, 0));}
}
