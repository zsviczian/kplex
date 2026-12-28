/** Native publication setup, review, folder export and recovery from destination conflicts. */
import {getAllTags, Keymap, Menu, Notice, parseLinktext, type App, type ButtonComponent, type HoverParent, type ToggleComponent} from "obsidian";
import {useState} from "react";
import {createRoot, type Root} from "react-dom/client";
import {readPublicationProfiles, type PublicationProfiles} from "../../application/publish/profiles";
import {publicationCanvasForExport, publicationColorChoices, readPublicationExportPreferences, type PublicationExportPreferences} from "../../application/publish/exportPreferences";
import {DEFAULT_PUBLISH_DRAWING_PNG_SCALE, DEFAULT_PUBLISH_UUID_PROPERTY, isPublishPropertyName, MAX_PUBLISH_DRAWING_PNG_SCALE,
  MAX_PUBLISH_PROFILE_PROPERTIES, MAX_PUBLISH_PROFILE_RULES, MIN_PUBLISH_DRAWING_PNG_SCALE,
  parsePublishProfile, publicationCanvasPaths, publicationMediaAllowed, type PublishProfile, type PublishRule, type PublishSelectionIssue} from "../../application/publish/selection";
import {officialCdnRuntime, offlineRuntimePath, readRuntimePack, RUNTIME_PACK_MAX_BYTES,
  type CdnRuntime, type PublicationDigest, type RuntimePack, type SiteRuntime} from "../../application/publish/runtimePack";
import {assemblePublicationSite, PublicationSiteLimit, publicationHasCanvasVideo, selectPublicationPins} from "../../application/publish/sitePackage";
import {offlinePublicationFolder, offlinePublicationHtml, OfflinePublicationLimit} from "../../application/publish/offlinePackage";
import {normalizeFieldName} from "../../core/contracts/fieldName";
import {publicationNotePath, PUBLICATION_MAX_CANVASES} from "../../core/plex/publication";
import {suggestedArtifactFilename} from "../../core/plex/export/artifactFilename";
import {defaultPublicationCanvas, readPublicationCanvasDefaults, type PublicationCanvasSettings} from "../../core/plex/publicationCanvas";
import {readViewConfiguration} from "../../core/plex/views/configuration";
import {elasticViewDefinition} from "../../core/plex/views/elastic/definition";
import type {GraphIndex} from "../../index/GraphIndex";
import type {PlainTranslationKey, Translator} from "../../lang";
import {compassControls} from "../../lang/webPublication";
import type {KplexSettings} from "../../settings";
import {ActionTargetPicker, type ActionPickerItem} from "../../ui/ActionTargetPicker";
import {FuzzySuggester} from "../../ui/components/FuzzySuggester";
import {fuzzyFilterStrings} from "../../ui/components/fuzzyFilterStrings";
import {numberSlider} from "../../ui/numberSlider";
import {PredicateRuleEditor} from "../../ui/predicates/PredicateRuleEditor";
import {canIndexPath, canIndexReference, indexedFile, indexedFiles} from "./indexPathPolicy";
import {publicationExternalLink} from "../../ui/features/publicationContent";
import {appendIcon, formActions, formField, formSelect, FormSetting, iconButton, KplexModal} from "./KplexModal";
import {readCachedPropertyNames} from "./hiddenPropertyName";
import {createPublishSelection, type NativePublishSelection, type PublishSelectionPreview, type PublishUuidOutcome} from "./publishSelection";
import {capturePublishGraph, PublishGraphError, type PublishGraphProgress} from "./publishGraph";
import {inspectPublicationCanvases, withPublishedCanvasText, type PublicationCanvasReview} from "./publishCanvases";
import {capturePublicationContent, inspectPublicationContent, PublicationContentError, type PublicationWarningCode} from "./publishContent";
import {choosePublicationFile, choosePublicationFolder, inspectPublicationFolder, PublicationFolderError, writePublicationFolder,
  type PublicationDestination, type PublicationExportFormat,
  type PublicationFolderFormat, type PublicationOccupiedFolder, type PublicationOpenTarget, type PublicationOutputFile,
  type PublicationOverwriteMode} from "./publishDestination";
import {PublishDestinationModal, type PublicationDestinationChoice} from "./PublishDestinationModal";
import type {PublicationDrawingDiagnostic} from "./publishDrawing";
import {publicationHtmlActions, publicationFolderActions, type PublicationOpenActions} from "./publishNativeDestination";
import {loadOfficialRuntimePack} from "./publishRuntimeDownload";
import type {PublicationSitePreview} from "./publishSitePreview";
import {publicationColorStyles} from "./publishTheme";

type RuleGroup = "include" | "exclude";
const publishSteps = [
  {id: "selection", headingKey: "publish.setupHeading", purpose: "publish.setupHelp"},
  {id: "content", headingKey: "publish.contentStep", purpose: "publish.contentStepHelp"},
  {id: "review", headingKey: "publish.previewHeading", purpose: "publish.reviewStepHelp"},
  {id: "reader", headingKey: "publish.readerStep", purpose: "publish.readerStepHelp"},
  {id: "export", headingKey: "publish.exportHeading", purpose: "publish.exportHelp"},
] as const;
type PublishStep = typeof publishSteps[number]["id"];
type RuleKind = PublishRule["kind"];
const ruleKinds: readonly RuleKind[] = ["note", "folder", "tag", "predicate"];
const allVaultNotes = {kind: "folder", path: "/", recursive: true} as const;
const exampleCondition = 'note["Status"] == "Public"';
const conditionFields = ["note.property", "file.path", "file.folder", "file.tags", "file.extension"] as const;
type PublishPorts = Readonly<{
  translate: Translator; version: string; hoverSource: string; index: GraphIndex; revision: () => number;
  settings: () => KplexSettings; saveProfiles: (opening: unknown, next: PublicationProfiles, current: () => boolean) => Promise<boolean>;
  presentationSettings: () => KplexSettings;
  saveExportPreferences: (patch: Partial<PublicationExportPreferences>) => Promise<void>;
  sitePreview: PublicationSitePreview;
  pinPaths: () => readonly string[];
  indexActivity: () => void;
  indexStatus: Readonly<{read: () => Readonly<{activeWork: boolean; label: string}>; subscribe: (listener: () => void) => () => void}>;
  closed: () => void;
}>;
type PreviewContent = Awaited<ReturnType<typeof inspectPublicationContent>>;
type PreviewGraph = Awaited<ReturnType<typeof capturePublishGraph>>;
type Work = Readonly<{signal: AbortSignal; current: () => boolean}>;
type FolderExportDestination = {folder: PublicationDestination; overwrite?: {folder: PublicationOccupiedFolder; mode: PublicationOverwriteMode}};
type CompletedExport = Readonly<{name: string; format: PublicationExportFormat; open: PublicationOpenActions}>;
type ExportPhase = "destination" | "content" | "package" | "write";
type DrawingWarning = Readonly<{source: string; target?: string; drawing?: PublicationDrawingDiagnostic}>;
type FindingPart = string | Readonly<{link: string; source?: string}>;
const referenceWarningHeadings: Partial<Record<PublicationWarningCode, PlainTranslationKey>> = {
  "external-embed-link": "publish.referencesExternal",
  "remote-media": "publish.referencesRemote",
  excluded: "publish.referencesExcluded",
  unresolved: "publish.referencesMissing",
  unsupported: "publish.referencesUnsupported",
  cycle: "publish.referencesRecursive",
  fragment: "publish.referencesFragment",
};
const canvasFindingMessages = {
  duplicate: "publish.elasticCanvasDuplicate",
  empty: "publish.elasticCanvasEmpty",
  unavailable: "publish.elasticCanvasUnavailable",
  limit: "publish.scopeLimit",
} as const;
type SetupFocus = "profile" | "entry" | "save" | "duplicate";

/** An inline picker keeps typed drafts separate from confirmed profile selections. */
function PublicationChoiceInput({label, placeholder, browse, resultsOwnerId, getValues, onChange, exactPaths = false}: {
  label: string; placeholder: string; browse: string; resultsOwnerId: string; getValues: () => readonly string[];
  onChange: (value: string) => void; exactPaths?: boolean;
}) {
  const [value, setValue] = useState("");
  const [browsing, setBrowsing] = useState(false);
  /** Keep the outer native row aware of the last value without rebuilding the control. */
  const update = (next: string): void => {setBrowsing(false);setValue(next);onChange(next);};
  return <FuzzySuggester<string> value={value} onChange={update} onChoose={update} getKey={key => key} getLabel={choice => choice}
    getResults={query => fuzzyFilterStrings(getValues(), browsing ? "" : query, 24, {caseSensitiveIdentity: exactPaths})}
    placeholder={placeholder} ariaLabel={label} resultsOwnerId={resultsOwnerId} openResultsOnFocus
    className="kplex-publish-choice dropdown kplex-native-combobox" disclosure={{label: browse, icon: null,
      /** Opening the native caret reveals the full collection without committing a selection. */
      onOpen: () => setBrowsing(true)}} onDismiss={() => setBrowsing(false)}
    floating floatingMode="viewport" closeOnBlur combobox />;
}

/** A native modal keeps the editable profile separate from read-only review and consent. */
export class PublishModal extends KplexModal {
  readonly #selection;
  private opened = false;
  private readonly findingHover = this.createFindingHoverParent();
  private findingMenu: Menu | null = null;
  private generation = 0;
  private work: AbortController | null = null;
  private exporting = false;
  private step: PublishStep = "selection";
  private graphAudit: AbortSignal | null = null;
  private draft: PublishProfile;
  private opening: unknown;
  private profiles: PublicationProfiles | null;
  private review: PublishSelectionPreview | null = null;
  private ids: PublishUuidOutcome | null = null;
  private graph: PreviewGraph | null = null;
  private media: PreviewContent | null = null;
  private canvases: PublicationCanvasReview | null = null;
  private includeCanvasText = false;
  private pack: RuntimePack | null = null;
  private packFilename = "";
  private packFeedback: PlainTranslationKey | null = null;
  private reviewing = false;
  private approvedMedia = new Set<string>();
  private approvedDrawingBacks = new Set<string>();
  private omitDrawings = false;
  private drawingFailure: DrawingWarning | null = null;
  private prepareAvailable = false;
  private readonly reviewHelpId = `${this.suggestionOwnerId}-publish-review-help`;
  private confirmDelete = false;
  private sectionsEl: HTMLElement | null = null;
  private readonly stepSections = new Map<PublishStep, HTMLElement>();
  private readonly stepScroll = new Map<PublishStep, number>();
  private stepCountEl: HTMLElement | null = null;
  private stepTitleEl: HTMLElement | null = null;
  private stepPurposeEl: HTMLElement | null = null;
  private outputActions: ReturnType<typeof formActions> | null = null;
  private actions: ReturnType<typeof formActions> | null = null;
  private statusEl: HTMLElement | null = null;
  private exportErrorEl: HTMLElement | null = null;
  private saveProfileButton: ButtonComponent | null = null;
  private savingProfile = false;
  private profileBaseline: PublishProfile;
  private progressEl: HTMLProgressElement | null = null;
  private statusText = "";
  private picker: ActionTargetPicker<string> | null = null;
  private ruleRoots: Root[] = [];
  private pngScale: ReturnType<typeof numberSlider> | null = null;
  private propertyNames: readonly string[] | null = null;
  private preferences: PublicationExportPreferences;
  private readonly cdn: CdnRuntime;
  private lastDestination: CompletedExport | null = null;
  private conflictedExport: {folder: PublicationDestination; format: PublicationFolderFormat} | null = null;
  private destinationPrompt: PublishDestinationModal | null = null;

  /** Capture profile settings when invoked. Opening Publish never runs a graph or a vault scan. */
  constructor(app: App, private readonly ports: PublishPorts) {
    super(app);
    this.opening = ports.settings().publishProfiles;
    this.preferences = readPublicationExportPreferences(ports.settings().publishExportPreferences);
    this.cdn = officialCdnRuntime(ports.version);
    this.profiles = readPublicationProfiles(this.opening);
    this.draft = this.profiles?.profiles[0] ?? this.newProfile();
    this.profileBaseline = this.draft;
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
      include: [], exclude: [], includePaths: [], excludePaths: [], properties: [], aliases: false, fullText: false, includeMedia: false, includeWebLinks: false, theme: true,
      drawingFormat: "svg", drawingPngScale: DEFAULT_PUBLISH_DRAWING_PNG_SCALE};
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
    this.exporting = this.reviewing = false;
    this.lastDestination = this.conflictedExport = null;
    this.canvases = null;
    this.graphAudit = null;
    this.ports.indexActivity();
    this.#selection.dispose();
    this.destinationPrompt?.close();
    this.dismissFindingInteractions();
    this.picker?.close();
    this.releaseSetup();
    this.contentEl.replaceChildren();
    this.sectionsEl = this.stepCountEl = this.stepTitleEl = this.stepPurposeEl = null;
    this.stepSections.clear();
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
    this.status(this.profileChanged() ? this.ports.translate("publish.unsaved") : "");
    this.renderStep();
  }

  /** Compare the persisted profile values, including normalized optional fields. */
  private profileChanged(): boolean {
    if (this.draft === this.profileBaseline) return false;
    try {return JSON.stringify(parsePublishProfile(this.draft)) !== JSON.stringify(this.profileBaseline);}
    catch {return JSON.stringify(this.draft) !== JSON.stringify(this.profileBaseline);}
  }

  /** Preserve per-file receipts only until another author action changes the review. */
  private retireReview(): void {
    this.generation++;
    this.work?.abort();
    this.work = null;
    this.exporting = false;
    this.#selection.invalidate();
    this.review = this.graph = this.media = null;
    this.canvases = null;
    this.includeCanvasText = false;
    this.ids = null;
    this.approvedMedia.clear();
    this.approvedDrawingBacks.clear();
    this.omitDrawings = false;
    this.drawingFailure = null;
    this.conflictedExport = null;
    this.prepareAvailable = false;
    this.stepScroll.delete("review");
  }

  /** Release native slider delivery and React fields before replacing their owning rows. */
  private releaseSetup(): void {
    this.pngScale?.dispose();
    this.pngScale = null;
    for (const root of this.ruleRoots.splice(0)) root.unmount();
  }

  /** Rebuild on profile-level changes while restoring the native setup scroll and action focus. */
  private renderForm(focus?: SetupFocus): void {
    const t = this.ports.translate;
    const scrollTop = this.sectionsEl?.scrollTop ?? 0;
    this.releaseSetup();
    this.contentEl.replaceChildren();
    this.stepSections.clear();
    const heading = this.contentEl.createDiv({cls: "kplex-publish-step-heading"});
    this.stepCountEl = heading.createEl("p", {cls: "kplex-publish-step-count"});
    this.stepTitleEl = heading.createEl("h2", {attr: {tabindex: "-1"}});
    this.stepPurposeEl = heading.createEl("p");
    const sections = this.sectionsEl = this.contentEl.createDiv({cls: "kplex-publish-sections"});
    for (const {id} of publishSteps) this.stepSections.set(id, sections.createDiv({cls: "kplex-publish-step",
      attr: {"data-publish-step": id, hidden: ""}}));
    const fields = this.stepSections.get("selection")!;
    const content = this.stepSections.get("content")!;
    formSelect(new FormSetting(fields).setName(t("publish.profile"))).addDropdown(control => {
      control.selectEl.dataset.publishFocus = "profile";
      control.addOption("", t("publish.newProfile"));
      for (const profile of this.profiles?.profiles ?? []) control.addOption(profile.id, profile.title);
      control.setValue(this.profiles?.profiles.some(item => item.id === this.draft.id) ? this.draft.id : "").onChange(id => {
        this.retireReview();
        this.stepScroll.delete("content");
        this.confirmDelete = false;
        this.draft = this.profiles?.profiles.find(item => item.id === id) ?? this.newProfile();
        this.profileBaseline = this.draft;
        this.status("");
        this.renderForm("profile");
      });
    });
    new FormSetting(fields).setName(t("publish.name")).addText(input => input.setValue(this.draft.title).onChange(title => this.update({title})));
    const entryNote = new FormSetting(fields).setName(t("publish.entry")).setDesc(this.draft.entryPath);
    entryNote.addButton(button => {
      button.buttonEl.dataset.publishFocus = "entry";
      button.setButtonText(t("publish.choose")).onClick(() => this.chooseEntry());
    });
    new FormSetting(fields).setName(t("publish.idProperty")).setDesc(t("publish.idPropertyHelp"))
      .addText(input => input.setValue(this.draft.uuidProperty).onChange(uuidProperty => this.update({uuidProperty})));
    this.renderRuleGroup(fields, "include");
    this.renderRuleGroup(fields, "exclude");
    this.renderProperties(content);
    this.renderCanvasSelection(content);
    const options = content.createDiv({cls: "kplex-publish-options"});
    new FormSetting(options).setName(t("publish.aliases")).setDesc(t("publish.aliasesHelp"))
      .addToggle(input => input.setValue(this.draft.aliases).onChange(aliases => this.update({aliases})));
    for (const [key, label] of [["fullText", "publish.fullText"], ["theme", "publish.theme"]] as const) {
      new FormSetting(options).setName(t(label)).addToggle(input => input.setValue(this.draft[key]).onChange(value => this.update({[key]: value})));
    }
    new FormSetting(options).setName(t("publish.media")).setDesc(t("publish.mediaHelp"))
      .addToggle(input => input.setValue(this.draft.includeMedia).onChange(value => this.update({includeMedia: value})));
    new FormSetting(options).setName(t("publish.webLinks")).setDesc(t("publish.webLinksHelp"))
      .addToggle(input => input.setValue(this.draft.includeWebLinks).onChange(includeWebLinks => this.update({includeWebLinks})));
    this.renderDrawingOptions(options);
    const localActions = formActions(content);
    localActions.addButton(button => {
      button.buttonEl.dataset.publishFocus = "save";
      this.saveProfileButton = button.setButtonText(t("publish.save")).onClick(() => {void this.saveDraft(false);});
    });
    localActions.addButton(button => {
      button.buttonEl.dataset.publishFocus = "duplicate";
      button.setButtonText(t("publish.duplicate")).setDisabled(!this.profiles).onClick(() => {
        this.update({id: this.owner().crypto.randomUUID()});this.renderForm("duplicate");
      });
    });
    const saved = this.profiles?.profiles.some(item => item.id === this.draft.id);
    if (saved) localActions.addButton(button => {
      button.setButtonText(t(this.confirmDelete ? "publish.deleteConfirm" : "publish.delete")).onClick(() => {
        if (this.confirmDelete) {void this.saveDraft(true);return;}
        this.confirmDelete = true;
        button.setButtonText(t("publish.deleteConfirm"));
      });
    });
    this.exportErrorEl = this.contentEl.createDiv({cls: "kplex-publish-export-error", attr: {role: "alert"}});
    const actions = this.actions = formActions(this.contentEl);
    this.statusEl = actions.descEl;
    this.statusEl.setAttribute("role", "status");
    this.statusEl.setText(this.statusText);
    this.progressEl = actions.infoEl.createEl("progress", {cls: "kplex-publish-progress", attr: {hidden: "", "aria-label": t("publish.exporting")}});
    this.outputActions = formActions(this.contentEl);
    this.outputActions.settingEl.addClass("kplex-publish-output-actions");
    this.renderStep();
    sections.scrollTop = scrollTop;
    if (focus) this.stepSections.get(this.step)?.querySelector<HTMLElement>(`[data-publish-focus="${focus}"]`)?.focus({preventScroll: true});
  }

  /** Keep author inputs mounted and restore each step's own scroll position. */
  private showStep(step: PublishStep, refreshReview = true): void {
    const changed = this.step !== step;
    if (changed) {
      if (this.sectionsEl) this.stepScroll.set(this.step, this.sectionsEl.scrollTop);
      this.dismissFindingInteractions();
      this.conflictedExport = null;
      this.exportErrorEl?.empty();
      this.step = step;
    }
    this.renderStep(refreshReview);
    if (changed && this.sectionsEl) {
      this.sectionsEl.scrollTop = this.stepScroll.get(step) ?? 0;
      this.stepTitleEl?.focus({preventScroll: true});
    }
  }

  /** Refresh only the visible page and its available actions. */
  private renderStep(refreshReview = true): void {
    const root = this.stepSections.get(this.step);
    if (!root) return;
    const t = this.ports.translate;
    const index = publishSteps.findIndex(step => step.id === this.step);
    const {headingKey, purpose} = publishSteps[index];
    this.stepCountEl?.setText(t("publish.stepCount", {current: index + 1, total: publishSteps.length}));
    this.stepTitleEl?.setText(t(headingKey));
    this.stepPurposeEl?.setText(t(purpose));
    for (const [id, section] of this.stepSections) section.hidden = this.step !== id;
    if (this.step === "review" && (refreshReview || !root.childElementCount)) this.renderReview(root);
    if (this.step === "reader" || this.step === "export") {
      root.replaceChildren();
      if (this.step === "reader") this.renderReaderOptions(root);
      else this.renderRuntimePack(root);
    }
    this.updateActions();
  }

  /** PNG density is saved with the profile and stays available when switching back from SVG. */
  private renderDrawingOptions(container: HTMLElement): void {
    const t = this.ports.translate;
    const format = formSelect(new FormSetting(container).setName(t("publish.drawingFormat")).setDesc(t("publish.drawingFormatHelp")));
    const label = t("publish.drawingPngScale");
    const resolution = new FormSetting(container).setName(label).setDesc(t("publish.drawingPngScaleHelp"));
    resolution.settingEl.hidden = this.draft.drawingFormat !== "png";
    /** Hide and disable the retained control together so SVG cannot receive stale slider events. */
    const showPng = (value: boolean): void => {
      resolution.settingEl.hidden = !value;
      this.pngScale?.setDisabled(!value);
    };
    this.pngScale = numberSlider(resolution, {label, value: this.draft.drawingPngScale,
      min: MIN_PUBLISH_DRAWING_PNG_SCALE, max: MAX_PUBLISH_DRAWING_PNG_SCALE, step: 1, disabled: resolution.settingEl.hidden,
      format: /** Keep resolution available while preview and export are still idle. */ value => `${value}×`,
      isCurrent: /** A retired or hidden slider must not edit the next profile. */ () => this.opened && this.step === "content" && !resolution.settingEl.hidden,
      onChange: /** Changing output density invalidates the exact detached preview. */ value => this.update({drawingPngScale: value}),
    });
    format.addDropdown(control => control.addOption("svg", t("publish.drawingSvg")).addOption("png", t("publish.drawingPng"))
      .setValue(this.draft.drawingFormat).onChange(value => {
        if (value !== "svg" && value !== "png") return;
        this.update({drawingFormat: value});
        showPng(value === "png");
      }));
  }

  /** Read property-name suggestions only from Obsidian's existing registry. */
  private cachedPropertyNames(): readonly string[] {
    return this.propertyNames ??= readCachedPropertyNames(this.app) ?? [];
  }

  /** Existing profile values stay editable, including values missing from the current metadata cache. */
  private renderProperties(container: HTMLElement): void {
    const t = this.ports.translate;
    const section = container.createDiv({cls: "kplex-publish-properties", attr: {"data-publish-selection": "properties"}});
    section.createEl("h3", {text: t("publish.properties")});
    const row = formSelect(new FormSetting(section).setName(t("publish.propertyName")).setDesc(t("publish.propertiesHelp")));
    const root = createRoot(row.controlEl.createDiv());
    this.ruleRoots.push(root);
    let name = "";
    let inputRevision = 0;
    /** Filter approved names from suggestions without dropping an old stored allowlist. */
    const getValues = (): readonly string[] => {
      const excluded = new Set([this.draft.uuidProperty, ...this.draft.properties].map(normalizeFieldName));
      return this.cachedPropertyNames().filter(value => !excluded.has(normalizeFieldName(value)));
    };
    /** Clear the confirmed input while leaving the authoring and focus in this section. */
    const renderChoice = (): void => root.render(<PublicationChoiceInput key={inputRevision} label={t("publish.propertyName")}
      placeholder={t("publish.propertyNamePlaceholder")} browse={t("publish.browseChoices")}
      resultsOwnerId={this.suggestionOwnerId} getValues={getValues} onChange={value => {name = value;}} />);
    renderChoice();
    const actions = new FormSetting(section).setClass("kplex-publish-setup-actions");
    const selected = section.createDiv({cls: "kplex-publish-selected"});
    actions.addButton(button => {
      /** Rebuild only chosen property rows using the current draft allowlist. */
      const refresh = (): void => {
        this.renderSelectedRows(selected, this.draft.properties.map(name => ({name})), index => {
          this.update({properties: this.draft.properties.filter((_, position) => position !== index)});
        }, button.buttonEl, refresh);
      };
      refresh();
      button.setButtonText(t("publish.addProperty")).onClick(() => {
        const property = name.trim(), normal = normalizeFieldName(property);
        if (!isPublishPropertyName(property) || normal === normalizeFieldName(this.draft.uuidProperty)
          || this.draft.properties.some(value => normalizeFieldName(value) === normal)) {this.status(t("publish.propertyInvalid"));return;}
        if (this.draft.properties.length >= MAX_PUBLISH_PROFILE_PROPERTIES) {this.status(t("publish.scopeLimit"));return;}
        const scrollTop = this.sectionsEl?.scrollTop ?? 0;
        this.update({properties: [...this.draft.properties, property]});
        name = "";
        inputRevision++;
        renderChoice();
        refresh();
        this.restoreSetupAction(button.buttonEl, scrollTop);
      });
    });
  }

  /** Choose individual saved canvases without reading unselected vault files or changing note rules. */
  private renderCanvasSelection(container: HTMLElement): void {
    const t = this.ports.translate;
    const section = container.createDiv({cls: "kplex-publish-properties", attr: {"data-publish-selection": "elastic-canvases"}});
    section.createEl("h3", {text: t("publish.elasticCanvases")});
    if (/\.canvas$/i.test(this.draft.entryPath)) new FormSetting(section).setName(t("publish.entry")).setDesc(this.draft.entryPath);
    const row = new FormSetting(section).setDesc(t("publish.elasticCanvasesHelp"));
    const selected = section.createDiv({cls: "kplex-publish-selected"});
    row.addButton(button => {
      /** Retain the current choices and the native launch target when a row is removed. */
      const refresh = (): void => {
        const paths = this.draft.canvasPaths ?? [];
        const supplemental = paths.filter(path => path !== this.draft.entryPath);
        this.renderSelectedRows(selected, supplemental.map(path => ({name: path})), index => {
          this.update({canvasPaths: paths.filter(path => path !== supplemental[index])});
        }, button.buttonEl, refresh);
        button.setDisabled(publicationCanvasPaths(this.draft).length >= PUBLICATION_MAX_CANVASES);
      };
      button.setButtonText(t("publish.addElasticCanvas")).onClick(() => {
        const current = new Set(this.draft.canvasPaths), included = new Set(publicationCanvasPaths(this.draft));
        const scroll = this.sectionsEl?.scrollTop ?? 0;
        const items = indexedFiles(this.app, this.app.vault.getFiles()).filter(file => file.extension.toLowerCase() === "canvas" && !included.has(file.path))
          .map(file => ({label: file.basename, detail: file.path, value: file.path, icon: "waypoints"}));
        this.openPathPicker(items, path => {
          this.update({canvasPaths: [...current, path]});
          refresh();
          const next = button.buttonEl.disabled ? selected.querySelector<HTMLButtonElement>(".setting-item:last-child button") ?? button.buttonEl : button.buttonEl;
          this.restoreSetupAction(next, scroll);
        });
      });
      refresh();
    });
  }

  /** Confirmed rows are independent of the selector; a removal focuses the following sibling, or its section action. */
  private renderSelectedRows(container: HTMLElement, rows: readonly {name: string; description?: string}[],
    remove: (index: number) => void, fallback: HTMLElement, refresh: () => void): void {
    container.replaceChildren();
    container.hidden = !rows.length;
    for (const [index, {name, description}] of rows.entries()) new FormSetting(container).setName(name).setDesc(description ?? "")
      .addButton(button => button.setButtonText(this.ports.translate("publish.remove")).onClick(() => {
        const scrollTop = this.sectionsEl?.scrollTop ?? 0;
        remove(index);
        refresh();
        const buttons = container.querySelectorAll("button");
        const next = buttons[Math.min(index, buttons.length - 1)] ?? fallback;
        this.restoreSetupAction(next, scrollTop);
      }));
  }

  /** Preserve the setup offset unless a shrinking selection would put keyboard focus outside the viewport. */
  private restoreSetupAction(control: HTMLElement, scrollTop: number): void {
    control.focus({preventScroll: true});
    const scroll = this.sectionsEl;
    if (!scroll) return;
    scroll.scrollTop = scrollTop;
    const viewport = scroll.getBoundingClientRect();
    const action = control.getBoundingClientRect();
    if (action.top < viewport.top) scroll.scrollTop += action.top - viewport.top;
    else if (action.bottom > viewport.bottom) scroll.scrollTop += action.bottom - viewport.bottom;
  }

  /** Use the same rule controls and native item selectors for inclusion and exclusion. */
  private renderRuleGroup(container: HTMLElement, group: RuleGroup): void {
    const t = this.ports.translate;
    const section = container.createDiv({cls: "kplex-publish-rules", attr: {"data-publish-selection": group}});
    section.createEl("h3", {text: t(group === "include" ? "publish.include" : "publish.exclude")});
    if (group === "include") {
      section.createEl("p", {text: t("publish.includeHelp")});
    }
    let kind: RuleKind = "note", recursive = false, expression = "", conditionValid = false, value = "", inputRevision = 0;
    const selections = new Map<Exclude<RuleKind, "predicate">, readonly string[]>();
    /** Capture suggestion paths only for the type the author is using. */
    const valuesFor = (type: Exclude<RuleKind, "predicate">): readonly string[] => {
      const existing = selections.get(type);
      if (existing) return existing;
      const {vault, metadataCache} = this.app;
      let values: readonly string[];
      if (type === "note") values = indexedFiles(this.app, vault.getMarkdownFiles()).map(file => file.path);
      else if (type === "folder") values = indexedFiles(this.app, vault.getAllFolders(true)).map(folder => folder.path);
      else {
        const tags = new Set<string>();
        for (const file of indexedFiles(this.app, vault.getMarkdownFiles())) {
          const cache = metadataCache.getFileCache(file);
          if (cache) for (const tag of getAllTags(cache) ?? []) tags.add(tag);
        }
        values = [...tags].sort();
      }
      selections.set(type, values);
      return values;
    };
    const selectors = formSelect(new FormSetting(section).setName(t("publish.rule")));
    const details = formSelect(new FormSetting(section));
    const predicate = formField(new FormSetting(section).setName(t("publish.conditionLabel")).setDesc(t("publish.conditionHelp")));
    predicate.descEl.createEl("code", {text: exampleCondition});
    const detailsRoot = createRoot(details.controlEl.createDiv());
    const predicateRoot = createRoot(predicate.controlEl.createDiv());
    this.ruleRoots.push(detailsRoot, predicateRoot);
    const folder = new FormSetting(section).setName(t("publish.recursive")).addToggle(input => input.onChange(choice => {recursive = choice;}));
    /** Keep the selected type and its input directly above Add rule. */
    const renderDetails = (): void => {
      folder.settingEl.hidden = kind !== "folder";
      details.settingEl.hidden = kind === "predicate";
      predicate.settingEl.hidden = kind !== "predicate";
      if (kind === "predicate") {
        detailsRoot.render(null);
        predicateRoot.render(<PredicateRuleEditor key={inputRevision} initial={expression} translate={t} allowedFields={conditionFields}
          suggestions={{
            properties: this.cachedPropertyNames(), tags: valuesFor("tag"), folders: valuesFor("folder"), noteTypes: [],
          }} onValidityChange={valid => {conditionValid = valid;}} onChange={source => {expression = source;}} />);
      } else {
        predicateRoot.render(null);
        const type = kind;
        const label = t(type === "note" ? "publish.ruleNote" : type === "folder" ? "publish.ruleFolder" : "publish.ruleTag");
        details.setName(label);
        detailsRoot.render(<PublicationChoiceInput key={`${type}-${inputRevision}`} label={label} placeholder={t("publish.ruleTargetPlaceholder")}
          browse={t("publish.browseChoices")}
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
    const actions = new FormSetting(section).setClass("kplex-publish-setup-actions");
    const selected = section.createDiv({cls: "kplex-publish-selected"});
    let allNotes: HTMLButtonElement | undefined;
    if (group === "include") actions.addButton(button => {
      allNotes = button.buttonEl;
      button.setButtonText(t("publish.allVaultNotes")).onClick(() => add(allVaultNotes));
    });
    /** Appending updates only the selected list, enabling another rule with the same type. */
    const add = (rule: PublishRule): void => {
      if (this.draft[group].length >= MAX_PUBLISH_PROFILE_RULES) {this.status(t("publish.scopeLimit"));return;}
      const scrollTop = this.sectionsEl?.scrollTop ?? 0;
      this.update({[group]: [...this.draft[group], rule]});
      value = "";expression = "";conditionValid = false;inputRevision++;
      renderDetails();
      refresh();
      this.restoreSetupAction(addRule, scrollTop);
    };
    /** Keep the All vault notes shortcut and the indented selected rows in agreement. */
    const refresh = (): void => {
      const isAllNotes = (rule: PublishRule): boolean => group === "include" && rule.kind === "folder" && rule.path === "/" && rule.recursive;
      if (allNotes) allNotes.hidden = this.draft[group].some(isAllNotes);
      const rows = this.draft[group].map(rule => ({
        name: isAllNotes(rule) ? t("publish.allVaultNotes")
          : rule.kind === "predicate" ? rule.expression : rule.kind === "tag" ? rule.tag : rule.path,
        description: rule.kind === "folder" && rule.recursive ? t("publish.recursive") : t(`publish.${rule.kind}`),
      }));
      this.renderSelectedRows(selected, rows, index => {
        this.update({[group]: this.draft[group].filter((_, position) => position !== index)});
      }, addRule, refresh);
    };
    let addRule: HTMLButtonElement;
    actions.addButton(button => {
      addRule = button.buttonEl;
      button.setButtonText(t("publish.add")).onClick(() => {
        if (kind === "predicate") {
          const source = expression.trim();
          if (!source || !conditionValid) {
            this.status(t("publish.conditionInvalid"));
            predicate.controlEl.querySelector<HTMLElement>("input, textarea")?.focus({preventScroll: true});
            return;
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
          if (target !== "/" && (!canIndexPath(this.app, target) || !this.app.vault.getFolderByPath(target))) {this.status(t("publish.missingRuleTarget"));return;}
          add({kind, path: target, recursive});
        } else {
          if (!indexedFile(this.app, target) || !target.toLowerCase().endsWith(".md")) {this.status(t("publish.missingRuleTarget"));return;}
          add({kind, path: target});
        }
      });
    });
    refresh();
  }

  /** Capture candidate paths only when the author opens an actual native search picker. */
  private chooseEntry(): void {
    const selected = this.draft.canvasPaths ?? [];
    const items: ActionPickerItem<string>[] = indexedFiles(this.app, this.app.vault.getFiles())
      .filter(file => /^(?:md|canvas)$/i.test(file.extension)
        && (file.extension.toLowerCase() === "md" || selected.length < PUBLICATION_MAX_CANVASES || selected.includes(file.path)))
      .map(file => ({label: file.basename, detail: file.path, value: file.path, icon: file.extension.toLowerCase() === "canvas" ? "waypoints" : "file-text"}));
    this.openPathPicker(items, entryPath => {
      this.update({entryPath});
      this.renderForm("entry");
    });
  }

  /** Keep all publication path pickers in the same modal lifetime and exact target scope. */
  private openPathPicker(items: readonly ActionPickerItem<string>[], select: (value: string) => void): void {
    this.picker?.close();
    const generation = this.generation;
    const picked = new ActionTargetPicker(this.app, items, this.ports.translate("publish.choose"), value => {
      if (this.opened && generation === this.generation && canIndexPath(this.app, value)) select(value);
    }, () => {if (this.picker === picked) this.picker = null;});
    this.picker = picked;
    picked.open();
  }

  /** Persist only profile settings through the host's existing serialized write owner. */
  private async saveDraft(remove: boolean): Promise<void> {
    if (this.work || this.savingProfile || !this.profiles || !remove && !this.profileChanged()) return;
    const t = this.ports.translate;
    let committed: PublishProfile;
    try {committed = remove ? this.draft : parsePublishProfile(this.draft);} catch {this.status(t("publish.invalid"));return;}
    const rows = [...this.profiles.profiles.filter(profile => profile.id !== committed.id), ...(remove ? [] : [committed])];
    if (rows.length > 100) {this.status(t("publish.scopeLimit"));return;}
    const next: PublicationProfiles = {version: 1, profiles: rows};
    const generation = this.generation;
    this.savingProfile = true;
    this.updateActions();
    try {
      const saved = await this.ports.saveProfiles(this.opening, next, () => this.opened && generation === this.generation);
      if (!this.opened) return;
      if (!saved) {this.status(t("publish.stale"));return;}
      this.opening = this.ports.settings().publishProfiles;
      this.profiles = readPublicationProfiles(this.opening);
      this.confirmDelete = false;
      if (generation === this.generation) {
        if (remove) {this.retireReview();this.draft = this.newProfile();}
        else this.draft = committed;
        this.profileBaseline = this.draft;
        this.renderForm("profile");
        if (!remove) {
          this.status(t("publish.saved"));
          new Notice(t("publish.saved"));
        }
      } else if (!remove && this.draft.id === committed.id) this.profileBaseline = committed;
    } catch {this.status(t("publish.failed"));}
    finally {this.savingProfile = false;if (this.opened) this.updateActions();}
  }

  /** Work ownership fences every asynchronous command, including cancellation and draft edits. */
  private async run(task: (work: Work) => Promise<void>, initial?: string, exportFailure?: (error: unknown) => void): Promise<void> {
    if (!this.opened || this.work) return;
    const t = this.ports.translate, controller = new (this.owner().AbortController)(), generation = this.generation;
    this.work = controller;
    this.conflictedExport = null;
    this.exportErrorEl?.empty();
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
      if (current()) {
        if (error instanceof PublicationContentError && error.reason === "drawing-unsupported") this.status(t("publish.drawing"));
        else if (exportFailure) exportFailure(error);
        else this.status(error instanceof PublishGraphError
          ? t(error.reason === "stale" ? "publish.stale" : error.reason === "limit" ? "publish.scopeLimit" : "publish.unavailable")
          : t("publish.failed"));
      }
    } finally {
      if (this.work === controller) {
        this.work = null;this.exporting = this.reviewing = false;this.clearProgress();
      }
      if (this.opened) {
        if (this.step === "export" && this.drawingFailure) this.showStep("review");
        else this.renderStep();
      }
    }
  }

  /** Only use the owning window's SHA-256 implementation, with no remote runtime sources. */
  private digest(): PublicationDigest {
    const subtle = this.owner().crypto.subtle;
    return async bytes => Array.from(new Uint8Array(await subtle.digest("SHA-256", bytes)), byte => byte.toString(16).padStart(2, "0")).join("");
  }

  /** File input grants inert bytes for this modal, subject to pack schema and integrity validation. */
  private importPack(file: File | undefined): void {
    if (!file) return;
    void this.acquirePack(async () => {
      if (file.size > RUNTIME_PACK_MAX_BYTES * 2) throw Error("Runtime pack too large");
      return JSON.parse(await file.text()) as unknown;
    }, "publish.packVerifying", "publish.packInvalid", file.name);
  }

  /** Download and file selection share verification. Keep the existing pack if a replacement fails. */
  private async acquirePack(load: (signal: AbortSignal) => Promise<unknown>,
    loading: PlainTranslationKey, failure: PlainTranslationKey, filename?: string): Promise<void> {
    await this.run(async work => {
      this.packFeedback = loading;
      this.renderStep();
      try {
        const value = await load(work.signal);
        if (!work.current()) return;
        const pack = await readRuntimePack(value, this.digest(), work.signal);
        if (!work.current()) return;
        this.pack = pack;
        this.packFilename = filename ?? `kplex-web-runtime-${pack.version}.json`;
        this.packFeedback = null;
      } catch {if (work.current()) this.packFeedback = failure;}
    }, "");
    if (this.opened && this.step === "export" && !this.work) {
      this.stepSections.get("export")?.querySelector<HTMLElement>("[data-publish-pack-feedback]")?.focus({preventScroll: true});
    }
  }

  /** Resolve the exact selection and detached graph only for the current reviewed profile. */
  private async preview(allowPreparation = false): Promise<void> {
    if (this.work) return;
    const t = this.ports.translate;
    if (!this.draft.include.length && !this.draft.includePaths.length) {this.status(t("publish.selectNotes"));return;}
    let profile: PublishProfile;
    try {profile = parsePublishProfile(this.draft);} catch {this.status(t("publish.invalid"));return;}
    // Keep an actionable review when backing out to check the setup. A failed graph or canvas
    // capture has no live review to restore, so the next Preview must try again from saved data.
    const actionableReview = this.hasReadyPreview() || this.prepareAvailable || Boolean(this.review?.reviewId && this.review.changes.length);
    if (this.step === "content" && actionableReview) {
      this.showStep("review", false);
      return;
    }
    this.retireReview();
    this.showStep("review");
    await this.run(async work => {
      this.reviewing = true;
      this.updateActions();
      const root = this.stepSections.get("review")!;
      const label = t("publish.working");
      const message = root.createDiv({text: label});
      const progress = root.createEl("progress", {cls: "kplex-publish-progress", attr: {"aria-label": label}});
      const indexWait = root.createDiv({cls: "kplex-publish-index-wait", attr: {hidden: ""}});
      indexWait.createEl("p", {text: t("publish.waitingForIndex")});
      const indexActivity = indexWait.createDiv({cls: "kplex-publish-index-activity", attr: {"data-publish-index-activity": ""}});
      const show = (text: string, done?: number, total?: number): void => {
        message.setText(text);
        progress.setAttribute("aria-label", text);
        if (done !== undefined && total) {progress.max = total;progress.value = done;}
        else progress.removeAttribute("value");
      };
      const review = await this.#selection.preview(profile, work.current, (phase, done, total) => {
        if (!work.current()) return;
        show(t(phase === "metadata" ? "publish.metadataProgress" : "publish.filteringProgress", {done, total}), done, total);
      });
      if (!work.current()) return;
      this.review = review;
      this.status(review.issues.length ? this.issueText(review.issues[0]) : "");
      if (!review.reviewId || review.changes.length) return;
      const scope = this.#selection.capture(review.reviewId);
      if (!scope) {this.status(t("publish.stale"));return;}
      const refreshIndexActivity = (): void => {
        if (!work.current() || indexWait.hidden) return;
        const status = this.ports.indexStatus.read();
        const activity = status.activeWork ? status.label : "";
        if (indexActivity.textContent !== activity) indexActivity.setText(activity);
      };
      let graph: PreviewGraph;
      const unsubscribe = this.ports.indexStatus.subscribe(refreshIndexActivity);
      try {
        graph = await this.captureGraph(scope, work.signal, allowPreparation, update => {
          if (!work.current()) return;
          indexWait.hidden = update.phase !== "vault" && !(update.phase === "notes" && update.waiting);
          if (update.phase === "notes") show(t("publish.relationshipProgress", {done: update.done, total: update.total}), update.done, update.total);
          else show(t(update.phase === "vault" ? "publish.checkingRelationships" : "publish.reviewingWebLinks"));
          refreshIndexActivity();
        });
      } catch (error) {
        if (error instanceof PublishGraphError && error.reason === "approval") {this.prepareAvailable = true;return;}
        throw error;
      } finally {
        unsubscribe();
        indexWait.hidden = true;
      }
      if (!work.current()) return;
      if (!graph.isCurrent()) {this.status(t("publish.stale"));return;}
      this.graph = graph;
      const canvasPaths = publicationCanvasPaths(profile);
      if (canvasPaths.length) {
        show(t("publish.reviewingCanvases"));
        const canvases = await this.captureCanvases(review, graph, work, false);
        if (!work.current()) return;
        if (!canvases?.isCurrent()) {this.status(t("publish.stale"));return;}
        this.canvases = canvases;
      }
      show(t("publish.reviewingContent"));
      await this.reviewContent(review, graph, work, this.approvedDrawingBacks);
    }, "");
  }

  /** Review the selected saved canvases against the same approved public note and link scope. */
  private captureCanvases(review: PublishSelectionPreview, graph: PreviewGraph, work: Work, includeTextCards: boolean) {
    const layout = readViewConfiguration(elasticViewDefinition, this.ports.settings().canvasViewSettings);
    const presentation = layout.status === "available" ? {
      connectFromGates: layout.values.connectFromGates === true, curvedConnectors: layout.values.curvedConnectors === true,
      alwaysShowGates: layout.values.alwaysShowGates === true,
    } : undefined;
    return inspectPublicationCanvases(this.app, publicationCanvasPaths(review.profile), {
      notes: new Map(review.identities.map(({path, id}) => [path, id])), web: graph.webIds, relations: graph.relations, presentation,
      includeTextCards, publicationId: review.profile.id,
    }, {signal: work.signal, current: () => work.current() && graph.isCurrent()}, this.digest());
  }

  /** A text opt-in belongs to this review and the exact saved files already inspected. */
  private async setCanvasText(value: boolean): Promise<void> {
    const {review, graph, canvases} = this;
    if (!review || !graph || !canvases?.textCardCount || value === this.includeCanvasText) return;
    await this.run(async work => {
      const updated = await this.captureCanvases(review, graph, work, value);
      if (!work.current()) return;
      if (!updated?.isCurrent() || !await canvases.verify(work)) {
        this.canvases = null; this.media = null; this.includeCanvasText = false;
        this.status(this.ports.translate("publish.stale")); return;
      }
      await this.reviewContent(review, graph, work, this.approvedDrawingBacks, {canvases: updated, includeText: value});
    });
  }

  /** Inspect content for the exact selection and opt-ins. Keep prior approvals if a refresh is cancelled. */
  private async reviewContent(review: PublishSelectionPreview, graph: PreviewGraph, work: Work, backs: Set<string>,
    canvasChange?: {canvases: PublicationCanvasReview; includeText: boolean}): Promise<void> {
    const {profile} = review, notes = new Map(review.identities.map(({path, id}) => [path, id]));
    const canvases = canvasChange?.canvases ?? this.canvases;
    const media = await inspectPublicationContent({app: this.app, notes, canvasTextCards: canvases?.textSources,
      current: () => graph.isCurrent() && canvases?.isCurrent() !== false, signal: work.signal,
      drawingFormat: profile.drawingFormat, drawingPngScale: profile.drawingPngScale, approvedDrawingBacks: backs,
      mediaAllowed: file => publicationMediaAllowed(profile, file.path), yieldWork: () => this.yieldWork()});
    if (!work.current()) return;
    if (canvasChange) {
      this.canvases = canvasChange.canvases;
      this.includeCanvasText = canvasChange.includeText;
    }
    const candidates = new Set(media.assets.map(asset => asset.path));
    for (const path of this.approvedMedia) if (!candidates.has(path)) this.approvedMedia.delete(path);
    this.media = media;
    this.approvedDrawingBacks = backs;
    this.drawingFailure = null;
    const blocker = this.canvasReviewBlocker();
    this.status(blocker ? this.ports.translate(blocker) : "");
  }

  /** Refresh attachments and references once for an individual or bulk Markdown-back change. */
  private async setDrawingBacks(paths: readonly string[], selected: boolean, trigger?: HTMLButtonElement): Promise<void> {
    const {review, graph, sectionsEl} = this;
    if (!review || !graph?.isCurrent() || this.work
      || paths.every(path => this.approvedDrawingBacks.has(path) === selected)) return;
    const scroll = sectionsEl?.scrollTop ?? 0, backs = new Set(this.approvedDrawingBacks);
    const document = this.contentEl.ownerDocument;
    const focusedLabel = trigger && document.activeElement === trigger ? trigger.getAttribute("aria-label") : null;
    for (const path of paths) {
      if (selected) backs.add(path);
      else backs.delete(path);
    }
    await this.run(work => this.reviewContent(review, graph, work, backs));
    if (sectionsEl !== this.sectionsEl || !sectionsEl) return;
    sectionsEl.scrollTop = scroll;
    if (focusedLabel && document.activeElement === document.body) {
      Array.from(sectionsEl.querySelectorAll("button"))
        .find(button => button.getAttribute("aria-label") === focusedLabel)?.focus({preventScroll: true});
    }
  }

  /** A graph request always uses the exact selection lease and host configuration revision. */
  private async captureGraph(scope: NativePublishSelection, signal: AbortSignal, allowPreparation: boolean,
    onProgress: (progress: PublishGraphProgress) => void): Promise<PreviewGraph> {
    if (allowPreparation) {this.graphAudit = signal;this.ports.indexActivity();}
    try {
      return await capturePublishGraph({app: this.app, index: this.ports.index, settings: this.ports.settings, revision: this.ports.revision,
        presentationSettings: this.ports.presentationSettings, owner: this.owner(), document: this.contentEl.ownerDocument, scope, signal, allowPreparation, onProgress});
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
      this.status(this.ports.translate(result.state === "complete" ? "publish.idsApplied" : "publish.idsReviewOutcome"));
    });
  }

  /** Retain the native confirmation only while the current Publish dialog can use its answer. */
  private confirmDestination(folder: PublicationOccupiedFolder): Promise<PublicationDestinationChoice | null> {
    return new Promise(resolve => {
      const dialog = new PublishDestinationModal(this.app, this.ports.translate, folder, choice => {
        if (this.destinationPrompt === dialog) this.destinationPrompt = null;
        resolve(choice);
      });
      this.destinationPrompt = dialog;
      dialog.open();
    });
  }

  /** Folder exports may reuse an occupied root or create a subfolder. */
  private async chooseFolderExport(owner: Window, work: Work, placement: PublicationExportPreferences["folderPlacement"],
    retryFolder?: PublicationDestination): Promise<FolderExportDestination | null> {
    while (work.current()) {
      const folder = retryFolder ?? await choosePublicationFolder(owner);
      if (!folder || !work.current()) return null;
      const occupied = placement === "root" ? await inspectPublicationFolder(folder) : null;
      if (!work.current()) return null;
      if (!occupied) return {folder};
      const choice = await this.confirmDestination(occupied);
      if (!choice || !work.current()) return null;
      if (choice !== "choose") return {folder, overwrite: {folder: occupied, mode: choice}};
    }
    return null;
  }

  /** Write the reviewed publication to the destination appropriate to its format. */
  private async exportSite(format: PublicationExportFormat, retryFolder?: PublicationDestination): Promise<void> {
    const {graph, review, canvases, preferences} = this;
    const runtime = this.runtimeFor(format);
    const t = this.ports.translate;
    if (this.step !== "export" || !graph || !review?.reviewId || !runtime || !this.canExport()) return;
    const scope = this.#selection.capture(review.reviewId);
    if (!scope || !graph.isCurrent()) {this.status(t("publish.stale"));this.showStep("review");return;}
    const approved = new Set(review.profile.includeMedia ? this.approvedMedia : []), allowUnsupportedDrawings = this.omitDrawings;
    const approvedDrawingBacks = new Set(this.approvedDrawingBacks);
    const siteMode = runtime.colorModes ? preferences.siteMode : "current";
    const drawingMode = !runtime.colorModes && preferences.drawingMode === "both" ? "current" : preferences.drawingMode;
    const pinned = preferences.includePins && runtime.pins ? this.ports.pinPaths() : [];
    const placement = retryFolder ? "subfolder" : preferences.folderPlacement;
    const previousDestination = this.lastDestination;
    let phase: ExportPhase = "destination";
    let sourcesCurrent = (): boolean => graph.isCurrent() && canvases?.isCurrent() !== false;
    await this.run(async work => {
      const owner = this.owner();
      const selection = format === "offline"
        ? {format, chosen: await choosePublicationFile(owner, suggestedArtifactFilename(graph.title, "html"))}
        : {format, chosen: await this.chooseFolderExport(owner, work, placement, retryFolder)};
      if (!work.current()) return;
      if (!selection.chosen) {this.status(t("publish.exportCancelled"));return;}
      this.exporting = true;
      this.drawingFailure = null;
      this.status(t("publish.exporting"));this.updateActions();
      const live = (): boolean => work.current() && graph.isCurrent() && canvases?.isCurrent() !== false;
      if (!live()) throw new PublishGraphError("stale");
      const document = this.contentEl.ownerDocument;
      const notes = new Map(review.identities.map(({path, id}) => [path, id]));
      const pins = selectPublicationPins(pinned, notes, graph.webIds, canvases?.idsByPath);
      phase = "content";
      const content = await capturePublicationContent({app: this.app, ownerDocument: document, notes, canvasTextCards: canvases?.textSources, current: live, signal: work.signal,
        drawingFormat: review.profile.drawingFormat, drawingPngScale: review.profile.drawingPngScale, drawingTheme: drawingMode,
        onProgress: (done, total) => {if (live()) this.showProgress(t("publish.convertingProgress", {done, total}), done, total);},
        approvedMedia: approved, approvedDrawingBacks, allowUnsupportedDrawings, mediaAllowed: file => publicationMediaAllowed(review.profile, file.path), yieldWork: () => this.yieldWork()});
      sourcesCurrent = () => graph.isCurrent() && canvases?.isCurrent() !== false && content.isCurrent();
      const current = (): boolean => work.current() && sourcesCurrent();
      if (!current() || !scope.files.every(scope.fileIsCurrent)) throw new PublishGraphError("stale");
      const encoder = new TextEncoder();
      const files = [...content.notes].map(([id, note]) => ({path: publicationNotePath(id), bytes: encoder.encode(note.html)})).concat(content.assets);
      const search = review.profile.fullText ? [...content.notes].map(([id, note]) => ({id, text: note.text.slice(0, 100_000)})) : undefined;
      const nodes = graph.nodes.map(node => ({...node, asset: content.drawingAssets.get(node.id)}));
      phase = "package";
      this.showProgress(t("publish.preparingFiles"));
      const theme = siteMode === "current" ? graph.theme
        : review.profile.theme ? publicationColorStyles(document, this.ports.settings(), siteMode) : undefined;
      const colorMode = siteMode === "current" ? undefined : siteMode;
      const digest = this.digest();
      const defaults = publicationCanvasForExport(preferences, runtime.colorModes === true);
      const entryCanvas = this.entryCanvas();
      const canvasDefaults = entryCanvas ? {...defaults, view: "elastic" as const, canvas: entryCanvas.id} : defaults;
      const entry = entryCanvas?.cards.find(card => card.id === entryCanvas.entry)?.node ?? entryCanvas?.cards.find(card => card.node)?.node ?? graph.entry;
      const site = await assemblePublicationSite({...graph, entry, nodes, colorMode, canvasDefaults, ...pins,
        canvases: withPublishedCanvasText(canvases?.canvases, content.canvasText)}, files, runtime, {digest, current, signal: work.signal,
        theme, search, previewHint: compassControls.insecure});
      const yieldWork = (): Promise<void> => this.yieldWork();
      let outputs: readonly PublicationOutputFile[];
      if (format === "site") outputs = site.files.map(({path, bytes}) => ({path, parts: [bytes]}));
      else {
        if (!("files" in runtime)) throw Error("Offline runtime missing");
        const offline = {digest, current, signal: work.signal, yieldWork, licensesLabel: compassControls.licenses,
          /** Encode local bytes in the modal's owning native window. */
          base64: (bytes: Uint8Array<ArrayBuffer>) => owner.btoa(String.fromCharCode(...bytes))};
        outputs = format === "offline" ? [{path: "index.html", parts: await offlinePublicationHtml(site, runtime, offline)}]
          : (await offlinePublicationFolder(site, runtime, offline)).map(({path, bytes}) => ({path, parts: [bytes]}));
      }
      if (!current() || (canvases && !await canvases.verify({signal: work.signal, current}))) {
        if (!work.current()) return;
        this.canvases = this.media = null;
        this.status(t("publish.stale"));this.showStep("review");return;
      }
      const progress = (done: number, total: number): void => {
        if (current()) this.showProgress(t("publish.writingProgress", {done, total}), done, total);
      };
      phase = "write";
      progress(0, outputs.length);
      if (selection.format === "offline") {
        const file = selection.chosen;
        await file.write(outputs[0].parts, () => {
          work.signal.throwIfAborted();
          if (!current()) throw new PublishGraphError("stale");
        });
        if (!work.current()) return;
        const open = await publicationHtmlActions(owner, file.handle, this.ports.sitePreview, outputs[0].parts);
        if (!work.current()) return;
        this.lastDestination = {name: file.name, format, open};
        this.status(t("publish.exportHtmlComplete", {filename: file.name}));
        return;
      }
      const {folder, overwrite} = selection.chosen;
      const manifestFile = selection.format === "site" ? site.files.find(file => file.path === "publication.json") : undefined;
      const previewFiles = manifestFile ? [...site.manifest.resources,
        {path: manifestFile.path, bytes: manifestFile.bytes.byteLength, sha256: await digest(manifestFile.bytes)}] : undefined;
      const output = await writePublicationFolder(folder, graph.title, selection.format, outputs, work.signal, current, {
        placement, overwrite, progress,
        startReplacing: () => {this.exporting = false;this.updateActions();},
      }).catch(error => {
        if (placement === "root" && current() && error instanceof PublicationFolderError && error.reason === "conflict") {
          this.conflictedExport = {folder, format: selection.format};
        }
        throw error;
      });
      if (work.current()) {
        const open = await publicationFolderActions(owner, output.directory, this.ports.sitePreview, previewFiles).catch(() => ({}));
        if (!work.current()) return;
        this.lastDestination = {name: output.name, format, open};
        this.status(t(format === "site" ? "publish.exportSiteComplete" : "publish.exportOfflineComplete", {folder: output.name}));
      }
    }, t(retryFolder ? "publish.exporting" : format === "offline" ? "publish.choosingFile" : "publish.choosingFolder"), error => {
      this.status("");
      this.exportErrorEl?.setText(this.exportFailureText(error, phase, format, sourcesCurrent()));
    });
    const completed = this.lastDestination;
    if (!completed?.open || completed === previousDestination || !this.opened) return;
    // Render the completed actions before launching a separate OS window.
    if (preferences.revealFolder) await this.openOutput("folder", completed);
    if (preferences.openBrowser && this.opened && this.lastDestination === completed && !this.work) await this.openOutput("index", completed);
  }

  /** Explain the failed stage without exposing exception payloads, native paths or generated content. */
  private exportFailureText(error: unknown, phase: ExportPhase, format: PublicationExportFormat, current: boolean): string {
    const t = this.ports.translate;
    if (error instanceof PublicationFolderError && error.reason === "partial") return t("publish.destinationPartial");
    if (!current || error instanceof PublishGraphError || error instanceof PublicationContentError && error.reason === "stale") {
      return t("publish.stale");
    }
    if (error instanceof OfflinePublicationLimit || error instanceof PublicationSiteLimit) return t("publish.scopeLimit");
    if (error instanceof PublicationContentError) {
      const path = error.path;
      if (error.reason === "limit") return path ? t("publish.exportSourceLimit", {path}) : t("publish.scopeLimit");
      if (path && error.reason === "dirty") return t("publish.exportDirtyNote", {path});
      if (path && error.reason === "media-invalid") return t("publish.exportInvalidMedia", {path});
    }
    if (error instanceof PublicationFolderError) {
      if (error.reason === "unavailable") return t("publish.destinationUnavailable");
      if (error.reason === "conflict") return t("publish.destinationConflict");
      if (error.reason === "changed") return t(format === "offline" ? "publish.htmlDestinationChanged" : "publish.destinationChanged");
    }
    if (phase === "content") return t("publish.exportContentFailed");
    if (phase === "package") return t("publish.exportPackageFailed");
    return t(format === "offline" ? "publish.htmlSaveFailed" : "publish.destinationFailed");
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
  private renderReview(root: HTMLElement): void {
    const t = this.ports.translate;
    this.dismissFindingInteractions();
    root.replaceChildren();
    root.createEl("p", {text: t("publish.publicWarning")});
    if (this.ids) this.renderList(root, t("publish.ids"), this.ids.receipts.map(({path, state}) => [{link: path}, ` · ${state}`]));
    const {review, graph, canvases, media} = this;
    if (review) {
      this.renderList(root, `${t("publish.notes")} · ${review.selectedPaths.length}`, review.selectedPaths.map(link => [{link}]));
      if (review.issues.length) this.renderList(root, t("publish.contentWarning"),
        review.issues.map(issue => issue.path ? [this.issueText(issue), " ", {link: issue.path}] : [this.issueText(issue)]));
      if (review.changes.length) {
        this.renderList(root, `${t("publish.ids")} · ${review.changes.length}`,
          review.changes.map(({path, property, before, after}) => [
            {link: path}, ` · ${property} · ${before === undefined ? "∅" : JSON.stringify(before)} → ${after}`,
          ]));
        if (review.reviewId) root.createEl("p", {text: t("publish.idsPending"), attr: {id: this.reviewHelpId}});
      }
    }
    if (this.prepareAvailable) root.createEl("p", {text: t("publish.prepareHelp"), attr: {id: this.reviewHelpId}});
    if (graph) {
      new FormSetting(root).setName(t("publish.relations")).setDesc(String(graph.relations.length));
      const links = graph.nodes.flatMap(node => node.url ? [[node.title, " · ", {link: node.url}]] : []);
      if (links.length) this.renderList(root, `${t("publish.webLinksReviewed")} · ${links.length}`, links);
    }
    if (canvases) {
      const group = root.createDiv({attr: {"data-publish-review": "elastic-canvases"}});
      const reviewed = canvases.findings.flatMap(row => "issue" in row ? [] : [[
        {link: row.path}, " · ", t("publish.elasticCanvasSummary", {included: row.included, omitted: row.omitted}),
      ]]);
      if (reviewed.length) this.renderList(group, `${t("publish.elasticCanvases")} · ${reviewed.length}`, reviewed);
      else if (canvases.findings.length) group.createEl("h3", {text: t("publish.elasticCanvases")});
      for (const row of canvases.findings) {
        if (!("issue" in row)) continue;
        const entry = row.path === review?.profile.entryPath;
        new FormSetting(group).setName(this.findingLabel(row.path)).setDesc(t(canvasFindingMessages[row.issue]))
          .addButton(button => button.setButtonText(t(entry ? "publish.choose" : "publish.remove"))
            .setDisabled(Boolean(this.work)).onClick(() => {
              if (this.work) return;
              if (entry) {
                this.showStep("selection");
                this.chooseEntry();
                return;
              }
              this.update({canvasPaths: (this.draft.canvasPaths ?? []).filter(path => path !== row.path)});
              this.renderForm();
              void this.preview();
            }));
      }
      if (canvases.textCardCount) new FormSetting(group).setName(t("publish.canvasText")).setDesc(t("publish.canvasTextHelp"))
        .addToggle(toggle => toggle.setValue(this.includeCanvasText).setDisabled(Boolean(this.work))
          .onChange(value => {void this.setCanvasText(value);}));
    }
    if (media && review) {
      if (media.drawingBacks.length) {
        const backs = root.createEl("details", {cls: "kplex-publish-list"});
        backs.open = true;
        backs.createEl("summary", {text: t("publish.drawingBacks")});
        new FormSetting(backs).setDesc(t("publish.drawingBacksHelp"))
          .addButton(/** Admit every listed back in a single review refresh. */ button => {
            iconButton(button, t("publish.selectAllDrawingBacks"), "list-checks").setDisabled(Boolean(this.work))
              .onClick(() => {void this.setDrawingBacks(media.drawingBacks, true, button.buttonEl);});
          })
          .addButton(/** Withdraw every listed back and retire its exclusive attachment candidates. */ button => {
            iconButton(button, t("publish.selectNoDrawingBacks"), "list-x").setDisabled(Boolean(this.work))
              .onClick(() => {void this.setDrawingBacks(media.drawingBacks, false, button.buttonEl);});
          });
        for (const path of media.drawingBacks) new FormSetting(backs).setName(this.findingLabel(path)).addToggle(control => {
          control.setValue(this.approvedDrawingBacks.has(path)).setDisabled(Boolean(this.work))
            .onChange(selected => {void this.setDrawingBacks([path], selected);});
        });
      }
      const groups = new Map<PlainTranslationKey, FindingPart[][]>();
      for (const {code, source, target} of media.warnings) {
        const heading = referenceWarningHeadings[code];
        if (!heading) continue;
        const entries = groups.get(heading) ?? [];
        entries.push(target ? [{link: source}, " · ", {link: target, source}] : [{link: source}]);
        groups.set(heading, entries);
      }
      for (const [heading, entries] of groups) this.renderList(root, t(heading), entries);
      const drawingReview = root.createDiv();
      this.renderDrawingWarnings(drawingReview);
      if (review.profile.includeMedia && media.assets.length) {
        const assets = root.createEl("details", {cls: "kplex-publish-list"});
        assets.open = true;
        assets.createEl("summary", {text: `${t("publish.assets")} · ${media.assets.length}`});
        const selections = new Map<string, ToggleComponent>();
        /** Both bulk choices change the exact set used by individual switches. */
        const selectAll = (selected: boolean): void => {
          if (this.work) return;
          for (const [path, control] of selections) {
            control.setValue(selected);
            this.selectAttachment(path, selected);
          }
          this.renderDrawingWarnings(drawingReview);
          this.updateActions();
        };
        new FormSetting(assets).setDesc(t("publish.mediaWarning"))
          .addButton(/** Approve the entire reviewed list. */ button => iconButton(button, t("publish.selectAllAttachments"), "list-checks")
            .setDisabled(Boolean(this.work)).onClick(() => selectAll(true)))
          .addButton(/** Revoke every attachment approval in this preview. */ button => iconButton(button, t("publish.selectNoAttachments"), "list-x")
            .setDisabled(Boolean(this.work)).onClick(() => selectAll(false)));
        for (const {path, bytes} of media.assets) new FormSetting(assets).setName(this.findingLabel(path)).setDesc(new Intl.NumberFormat().format(bytes) + " B")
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
  private drawingWarningParts({source, target, drawing}: DrawingWarning): FindingPart[] {
    const t = this.ports.translate, stage = drawing?.stage;
    const reason = t(stage === "dependency-approval" ? "publish.drawingApprovalNeeded"
      : stage === "dependency-unavailable" || stage === "image" && target ? "publish.drawingAttachmentUnavailable"
      : stage === "bridge" ? "publish.drawingCompanionUnavailable"
      : stage === "template" ? "publish.drawingSavedFileNeeded"
      : drawing?.phase === "review" ? "publish.drawingContentUnsupported" : "publish.drawingConversionFailed");
    const parts: FindingPart[] = [];
    if (source) parts.push({link: source}, " · ");
    if (target) parts.push({link: target, source}, " · ");
    parts.push(reason);
    return parts;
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
      const rows = new Map<string, FindingPart[]>();
      for (const warning of warnings) {
        const parts = this.drawingWarningParts(warning);
        rows.set(JSON.stringify(parts), parts);
      }
      for (const parts of rows.values()) this.appendFinding(list.createEl("li"), parts);
      new FormSetting(container).setName(t("publish.drawingsOmit")).addToggle(control => control.setValue(this.omitDrawings).onChange(value => {
        this.omitDrawings = value;this.updateActions();
      }));
    }
  }

  /** Group the site's available palettes, starting view, and optional pins. */
  private renderReaderOptions(root: HTMLElement): void {
    const t = this.ports.translate;
    let updateThemeAvailability = (): void => {};
    for (const [mode, label, help] of [
      ["siteMode", "publish.siteColorMode", "publish.siteColorModeHelp"],
      ["drawingMode", "publish.drawingColorMode", "publish.drawingColorModeHelp"],
    ] as const) {
      formSelect(new FormSetting(root).setName(t(label)).setDesc(t(help))).addDropdown(input => {
        for (const choice of publicationColorChoices) input.addOption(choice, t(`publish.colorMode.${choice}`));
        input.setValue(this.preferences[mode]).setDisabled(Boolean(this.work)).onChange(value => {
          const choice = publicationColorChoices.find(option => option === value);
          if (choice) {
            this.setExportPreferences({[mode]: choice});
            if (mode === "siteMode") updateThemeAvailability();
          }
        });
      });
    }
    updateThemeAvailability = this.renderReaderDefaults(root);
    new FormSetting(root).setName(t("publish.includePins")).setDesc(t("publish.includePinsHelp"))
      .addToggle(control => control.setValue(this.preferences.includePins).onChange(includePins => this.setExportPreferences({includePins})));
  }

  /** Keep runtime source, pack choice, and completion behavior with the format buttons. */
  private renderRuntimePack(root: HTMLElement): void {
    const t = this.ports.translate;
    const elastic = Boolean(this.canvases?.canvases.length);
    if (this.hasReadyPreview() && !this.canExport()) root.createEl("p", {text: t("publish.resolveBeforeExport")});
    formSelect(new FormSetting(root).setName(t("publish.folderPlacement")).setDesc(t("publish.folderPlacementHelp"))).addDropdown(input => input
      .addOption("subfolder", t("publish.folderPlacementNew")).addOption("root", t("publish.folderPlacementRoot"))
      .setValue(this.preferences.folderPlacement).setDisabled(Boolean(this.work)).onChange(value => {
        if (value === "subfolder" || value === "root") this.setExportPreferences({folderPlacement: value});
      }));
    formSelect(new FormSetting(root).setName(t("publish.siteRuntime")).setDesc(t(elastic ? "publish.elasticCanvasBundle" : "publish.siteRuntimeHelp"))).addDropdown(input => input
      .addOption("cdn", t("publish.siteRuntimeCdn")).addOption("bundle", t("publish.siteRuntimeBundle"))
      .setValue(elastic ? "bundle" : this.preferences.siteRuntime).setDisabled(elastic || Boolean(this.work)).onChange(value => {
        if (value === "cdn" || value === "bundle") this.setExportPreferences({siteRuntime: value});
      }));
    const pack = new FormSetting(root);
    if (this.pack) {
      pack.settingEl.addClass("kplex-publish-pack-ready");
      pack.setName(t("publish.packFile", {filename: this.packFilename}));
      pack.nameEl.setAttrs({role: "status", tabindex: "-1", "data-publish-pack-feedback": ""});
      appendIcon(pack.nameEl, "check");
      pack.addButton(button => iconButton(button, t("publish.packRemove"), "trash-2").setDisabled(Boolean(this.work)).onClick(() => {
        this.pack = null;this.packFilename = "";this.packFeedback = null;
        this.renderStep();
        root.querySelector<HTMLElement>("[data-publish-pack-download]")?.focus({preventScroll: true});
      }));
    } else {
      formSelect(pack.setName(t("publish.pack")).setDesc(t("publish.packDownloadHelp")));
      pack.settingEl.addClass("kplex-publish-setup-actions");
      const fileInput = pack.controlEl.createEl("input", {attr: {type: "file", accept: ".json", "aria-label": t("publish.pack"), hidden: ""}});
      fileInput.addEventListener("change", () => this.importPack(fileInput.files?.[0]));
      pack.addButton(button => {
        button.buttonEl.dataset.publishPackDownload = "";
        button.setButtonText(t("publish.packDownload")).setDisabled(Boolean(this.work)).onClick(() => {
          void this.acquirePack(signal => loadOfficialRuntimePack(this.owner(), signal), "publish.packDownloading", "publish.packDownloadFailed");
        });
      });
      pack.addButton(button => button.setButtonText(t("publish.packChooseFile")).setDisabled(Boolean(this.work)).onClick(() => fileInput.click()));
    }
    const warning = this.readerPackWarning(this.pack);
    const feedback = this.packFeedback ?? warning ?? (!this.pack ? "publish.offlineRuntimeRequired" : null);
    if (feedback) {
      root.createDiv({cls: "kplex-publish-pack-feedback", text: t(feedback),
        attr: {role: "status", tabindex: "-1", "data-publish-pack-feedback": ""}});
    }
    for (const [key, label] of [
      ["openBrowser", "publish.openBrowserOnExport"], ["revealFolder", "publish.revealOnExport"],
    ] as const) {
      if (key === "revealFolder" && this.lastDestination && !this.lastDestination.open.folder) continue;
      new FormSetting(root).setName(t(label)).addToggle(control => control.setValue(this.preferences[key]).setDisabled(Boolean(this.work))
        .onChange(value => this.setExportPreferences({[key]: value})));
    }
  }

  /** Keep the initial presentation separate from the features and palettes available to readers. */
  private renderReaderDefaults(root: HTMLElement): () => void {
    const t = this.ports.translate;
    root.createEl("h3", {text: t("publish.readerDefaults")});
    root.createEl("p", {text: t("publish.readerDefaultsHelp")});
    const values = {...defaultPublicationCanvas, crosslinks: this.graph?.appearance?.showCrossLinks ?? defaultPublicationCanvas.crosslinks,
      ...this.preferences.canvasDefaults};
    const entryCanvas = this.entryCanvas();
    const save = (patch: Partial<PublicationCanvasSettings>): void =>
      this.setExportPreferences({canvasDefaults: {...this.preferences.canvasDefaults, ...patch}});
    let updateThemeAvailability = (): void => {};
    for (const [key, label, options] of [
      ["view", "publish.readerView", {compass: "view.classic", mindmap: "view.mindmap"}],
      ["dock", "publish.readerDock", {left: "publish.readerLeft", right: "publish.readerRight", bottom: "publish.readerBottom"}],
      ["theme", "publish.readerTheme", {system: "publish.readerSystem", light: "publish.colorMode.light", dark: "publish.colorMode.dark"}],
    ] as const) {
      const setting = new FormSetting(root).setName(t(label));
      if (key === "theme") setting.setDesc(t("publish.readerThemeHelp"));
      formSelect(setting).addDropdown(input => {
        for (const [choice, caption] of Object.entries(options)) input.addOption(choice, t(caption));
        const fixedCanvas = key === "view" && entryCanvas;
        if (fixedCanvas) input.addOption("elastic", fixedCanvas.title);
        input.setValue(fixedCanvas ? "elastic" : values[key]).setDisabled(Boolean(fixedCanvas || this.work)).onChange(value => {
          const change = readPublicationCanvasDefaults({[key]: value});
          if (change) save(change);
        });
        if (key === "theme") {
          updateThemeAvailability = () => {input.setDisabled(Boolean(this.work) || this.preferences.siteMode !== "both");};
          updateThemeAvailability();
        }
      });
    }
    for (const [key, label] of [
      ["sidecar", "publish.readerSidecar"], ["siblings", "publish.readerSiblings"],
      ["crosslinks", "publish.readerCrosslinks"], ["ontology", "publish.readerOntology"],
    ] as const) new FormSetting(root).setName(t(label)).addToggle(input =>
      input.setValue(values[key]).setDisabled(Boolean(this.work)).onChange(value => save({[key]: value})));
    return updateThemeAvailability;
  }

  /** Persist explicit controls through the plugin's serialized settings writer, independently of review consent. */
  private setExportPreferences(patch: Partial<PublicationExportPreferences>): void {
    this.preferences = {...this.preferences, ...patch};
    this.updateActions();
    void this.ports.saveExportPreferences(patch).catch(() => this.status(this.ports.translate("publish.exportPreferencesFailed")));
  }

  /** Show the completed destination's actions below the export footer. */
  private renderCompletion(): void {
    const destination = this.lastDestination, controls = this.outputActions;
    if (!controls) return;
    controls.controlEl.replaceChildren();
    const canOpen = this.step === "export" && !this.work && destination
      && (destination.format === "offline" || destination.open.folder || destination.open.index);
    controls.settingEl.hidden = !canOpen;
    if (!canOpen) return;
    const t = this.ports.translate;
    controls.setDesc(destination.format !== "offline" ? t("publish.lastExportFolder", {folder: destination.name})
      : destination.open.locate ? t("publish.htmlLocateHelp", {filename: destination.name})
        : destination.open.folder ? destination.name : t("publish.htmlFindManually", {filename: destination.name}));
    if (destination.open.folder) controls.addButton(button => button.setButtonText(t("publish.showExportFolder")).onClick(() => {void this.openOutput("folder");}));
    if (destination.open.locate) {
      const input = controls.controlEl.createEl("input", {attr: {type: "file", accept: ".html,.htm", hidden: ""}});
      input.addEventListener("change", () => {
        const file = input.files?.[0];
        input.value = "";
        if (!file || this.lastDestination !== destination || this.work) return;
        try {if (destination.open.locate?.(file)) return;} catch { /* The desktop shell could not reveal the selected file. */ }
        new Notice(t("publish.htmlLocateFailed", {filename: destination.name}));
      });
      controls.addButton(button => button.setButtonText(t("publish.htmlLocateFolder")).onClick(() => input.click()));
    }
    if (destination.open.index) controls.addButton(button => button.setButtonText(t(destination.open.browserPreview
      ? "publish.openHtmlPreview" : destination.format === "site" ? "publish.openSite" : "publish.openOffline"))
      .onClick(() => {void this.openOutput("index");}));
  }

  /** Send only the last successfully written destination to the local desktop reveal capability. */
  private async openOutput(target: PublicationOpenTarget, state = this.lastDestination): Promise<void> {
    const open = state?.open[target];
    if (!open) return;
    const opened = await open().catch(() => false);
    if (!opened && this.opened && this.lastDestination === state) new Notice(this.ports.translate("publish.outputOpenFailed"));
  }

  /** Apply modal layering when Page preview creates its asynchronous native popover. */
  private createFindingHoverParent(): HoverParent {
    let active: HoverParent["hoverPopover"] = null;
    return {
      get hoverPopover() {return active;},
      set hoverPopover(popover) {
        active = popover;
        if (popover) queueMicrotask(() => {if (active === popover) popover.hoverEl?.addClass("kplex-publish-hover");});
      },
    };
  }

  /** Release native review overlays before their anchors are removed. */
  private dismissFindingInteractions(): void {
    this.findingMenu?.hide();
    this.findingMenu = null;
    this.findingHover.hoverPopover?.unload();
    this.findingHover.hoverPopover = null;
  }

  /** Keep selection rows' file names navigable without coupling the link to their toggle. */
  private findingLabel(link: string): DocumentFragment {
    const label = this.contentEl.ownerDocument.adoptNode(createFragment());
    this.appendFinding(label, [{link}]);
    return label;
  }

  /** Render only existing vault destinations and safe web URLs as actions. */
  private appendFinding(parent: HTMLElement | DocumentFragment, parts: readonly FindingPart[]): void {
    for (const part of parts) {
      if (typeof part === "string") {parent.append(part);continue;}
      const {link, source} = part;
      if (!canIndexReference(this.app, source ?? "", link)) continue;
      const exact = this.app.vault.getFileByPath(link);
      const parsed = exact ? {path: link, subpath: ""} : parseLinktext(link);
      const path = parsed.path || (parsed.subpath && source) || "";
      const file = exact ?? this.app.vault.getFileByPath(path);
      const url = file ? null : publicationExternalLink(link);
      if (!file && !url) {parent.append(link);continue;}
      const anchor = parent.createEl("a", {text: link});
      if (url) {
        anchor.className = "external-link";
        anchor.href = url;
        anchor.target = "_blank";
        anchor.rel = "noopener noreferrer";
      } else if (file) {
        const linktext = file.path + parsed.subpath, sourcePath = source ?? file.path;
        anchor.className = "internal-link";
        anchor.href = `#${encodeURIComponent(linktext)}`;
        anchor.dataset.href = linktext;
        /** Navigation remains read-only if the path no longer resolves to the reviewed file. */
        const isCurrent = (): boolean => this.opened && anchor.isConnected && indexedFile(this.app, path) === file
          && this.app.metadataCache.getFirstLinkpathDest(path, sourcePath) === file;
        anchor.addEventListener("click", event => {
          event.preventDefault();event.stopPropagation();
          if (isCurrent()) void this.app.workspace.openLinkText(linktext, sourcePath, Keymap.isModEvent(event) || "tab")
            .catch(() => {if (this.opened) new Notice(this.ports.translate("ontology.usage.openFailed"));});
        });
        anchor.addEventListener("mouseover", event => {
          if (!Keymap.isModifier(event, "Mod") || !isCurrent()) return;
          this.app.workspace.trigger("hover-link", {event, source: this.ports.hoverSource, hoverParent: this.findingHover, targetEl: anchor, linktext, sourcePath});
        });
        anchor.addEventListener("contextmenu", event => {
          event.preventDefault();event.stopPropagation();
          if (!isCurrent()) return;
          this.findingMenu?.hide();
          const menu = Menu.forEvent(event).setParentElement(this.modalEl);
          if (!this.app.workspace.handleLinkContextMenu(menu, linktext, sourcePath)) return;
          this.findingMenu = menu;
          menu.onHide(() => {if (this.findingMenu === menu) this.findingMenu = null;});
          menu.showAtMouseEvent(event);
        });
      }
    }
  }

  /** Large reviews render their exact list only when the author opens the disclosure. */
  private renderList(parent: HTMLElement, title: string, items: readonly (readonly FindingPart[])[]): void {
    const details = parent.createEl("details", {cls: "kplex-publish-list"});
    details.createEl("summary", {text: title});
    details.addEventListener("toggle", () => {
      if (!details.open || details.querySelector("ul")) return;
      const list = details.createEl("ul");
      for (const item of items) this.appendFinding(list.createEl("li"), item);
    });
  }

  /** Expose only the navigation and actions appropriate to the visible step. */
  private updateActions(): void {
    const actions = this.actions, t = this.ports.translate;
    this.saveProfileButton?.setDisabled(!this.profiles || this.savingProfile || Boolean(this.work) || !this.profileChanged());
    if (!actions) return;
    this.renderCompletion();
    actions.controlEl.replaceChildren();
    if (this.work) {
      if (this.reviewing && !this.work.signal.aborted) actions.addButton(button => button.setButtonText(t("publish.cancelReview")).onClick(() => {
        this.work?.abort();this.status(t("publish.reviewCancelled"));this.updateActions();
      }));
      if (this.exporting && !this.work.signal.aborted) actions.addButton(button => button.setButtonText(t("publish.cancelWork")).onClick(() => {
        this.work?.abort();this.status(t("publish.exportCancelled"));this.updateActions();
      }));
      return;
    }
    const index = publishSteps.findIndex(step => step.id === this.step);
    const previous = publishSteps[index - 1], next = publishSteps[index + 1];
    if (previous) actions.addButton(button => button.setButtonText(t("publish.editSelection")).onClick(() => {
      this.status("");
      this.showStep(previous.id, false);
    }));
    if (this.step === "export" && this.hasReadyPreview()) {
      const exportable = this.canExport();
      const retry = this.conflictedExport;
      if (retry && exportable && this.runtimeFor(retry.format)) actions.addButton(button =>
        button.setButtonText(t("publish.retrySubfolder")).onClick(() => {void this.exportSite(retry.format, retry.folder);}));
      for (const [format, label] of [["site", "publish.export"], ["offline-folder", "publish.exportOfflineFolder"],
        ["offline", "publish.exportOffline"]] as const) actions.addButton(button => {
        button.setButtonText(t(label)).setDisabled(!exportable || !this.runtimeFor(format)).onClick(() => {void this.exportSite(format);});
        if (format === "site") button.setCta();
      });
      return;
    }
    if (this.step === "review") {
      const needsIds = this.review?.reviewId && this.review.changes.length;
      if (needsIds || this.prepareAvailable) {
        actions.addButton(button => {
          button.setButtonText(t(needsIds ? "publish.applyIds" : "publish.prepare")).setCta()
            .onClick(() => {void (needsIds ? this.applyIds() : this.preview(true));});
          button.buttonEl.setAttribute("aria-describedby", this.reviewHelpId);
        });
        return;
      }
    }
    if (this.step === "content" || this.step === "export" || this.step === "review" && !this.hasReadyPreview()) {
      actions.addButton(button => button.setButtonText(t("publish.preview")).setCta().onClick(() => {void this.preview();}));
      return;
    }
    if (next) actions.addButton(button => button.setButtonText(t("publish.continue")).setCta().onClick(() => {
        this.status("");
        if (this.step === "selection") {
          if (!this.draft.title.trim() || !this.draft.entryPath) {this.status(t("publish.invalid"));return;}
          if (!this.draft.include.length && !this.draft.includePaths.length) {this.status(t("publish.selectNotes"));return;}
        }
        if (this.step === "reader" && !this.hasReadyPreview()) {void this.preview();return;}
        this.showStep(next.id);
      }));
  }

  /** Reviewed resources become exportable only while their exact source scope is current. */
  private hasReadyPreview(): boolean {
    return Boolean(this.review?.reviewId && this.media && this.graph?.isCurrent() && this.canvases?.isCurrent() !== false
      && !this.canvasReviewBlocker());
  }

  /** Canvas issues block export independently of attachment and drawing review. */
  private canvasReviewBlocker(): PlainTranslationKey | undefined {
    if (this.canvases?.findings.some(row => "issue" in row)) return "publish.canvasReviewBlocked";
    if (this.review && /\.canvas$/i.test(this.review.profile.entryPath) && !this.entryCanvas()) return "publish.canvasEntryNeedsContent";
    return undefined;
  }

  /** Resolve the entry only from the same reviewed Canvas subset that will be written. */
  private entryCanvas() {
    const id = this.review && this.canvases?.idsByPath.get(this.review.profile.entryPath);
    return id ? this.canvases?.canvases.find(canvas => canvas.id === id) : undefined;
  }

  /** Older packs can still export the options they support without losing a reviewed pin. */
  private readerPackWarning(pack: RuntimePack | null): PlainTranslationKey | undefined {
    const ids = this.canvases?.idsByPath;
    if (ids?.size && !pack?.elasticCanvases) return "publish.elasticCanvasReader";
    if (this.canvases?.canvases.some(canvas => canvas.cards.some(card => card.html !== undefined)) && !pack?.canvasText) return "publish.canvasTextReader";
    if (publicationHasCanvasVideo(this.canvases?.canvases) && !pack?.canvasVideoModes) return "publish.canvasVideoReader";
    if (!pack?.canvasImages && this.review?.profile.includeMedia && this.media?.canvasImagePaths.size
      && [...this.media.canvasImagePaths].some(path => this.approvedMedia.has(path))) return "publish.canvasImageReader";
    if (pack && !pack.canvasPins && this.preferences.includePins && ids?.size && this.ports.pinPaths().some(path => ids.has(path))) {
      return "publish.canvasPinsPack";
    }
    if (pack && !pack.canvasDefaults && publicationCanvasForExport(this.preferences, pack.colorModes === true)) return "publish.readerDefaultsPack";
    return undefined;
  }

  /** Hosted export can use the latest CDN reader without a download. Offline formats always embed a validated pack. */
  private runtimeFor(format: PublicationExportFormat): SiteRuntime | null {
    const elastic = Boolean(this.canvases?.canvases.length);
    if (format === "site" && this.preferences.siteRuntime === "cdn" && !elastic) return this.cdn;
    const pack = this.pack;
    if (!pack || this.readerPackWarning(pack)) return null;
    if (format === "site") return pack;
    if (format === "offline-folder") return pack.offlineFolder ? pack : null;
    return pack.files.some(file => file.path === offlineRuntimePath) ? pack : null;
  }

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
