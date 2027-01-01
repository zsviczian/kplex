/**
 * Cold Eager builds track native Markdown changes until their own source receipts publish.
 * A saved preview rejected for structural drift can remain navigable while startup joins an
 * active source comparison and its queued topology handoffs under one deadline.
 * Failed or stalled comparison retains the progressive fallback.
 * Repeated interruptions share one adaptive retry deadline until the writer makes progress.
 * Visible file commits share the ordinary reactive backlog so a completed priority edit
 * does not trigger a second file patch when the background debounce expires.
 * Native focus drives live inactive effort and new snapshot admission without cache invalidation.
 * A visible Plex's focused Markdown Sidecar can admit its first required startup save. It does
 * not raise background throughput, bypass an explicit pause or admit ordinary edit saves.
 * Initial preparation keeps its established pace; already-admitted saves finish across tab changes.
 * Passive index status exposes effective effort and live verification retries without scheduling work.
 * Captured section opens retain exact native request identities. Explicit node copies use the
 * revocable host clipboard owner; section-scoped bulk visibility uses the existing settings queue.
 * Related-note completion keeps link and creation preferences independent through that same writer.
 * Hidden-link feedback is leased to the invoking mounted Plex and retired on navigation/unmount.
 * Connection ontology replacements retain exact property owners and independently durable paired outcomes.
 * Pin moves recheck a captured canonical order and publish presentation only; unavailable saved
 * destinations remain bookmark entries and never acquire sources merely for reordering.
 * Eager startup admits optional URL replay only after primary graph completion, so its higher
 * per-owner preparation cannot starve saved-graph hydration or initial source compilation.
 * Full publication retires captured creates and proven startup renames. A later metadata save
 * stays a per-file update, while newer native topology retains its own revision.
 * Pending relationship repair shows an active source audit's measured progress; a settled
 * unavailable scope retains the existing incomplete state instead of hiding ongoing validation.
 * Saved native centers/history are primed before asynchronous startup. Partial graph absence
 * cannot select and persist an unrelated history entry while the requested center is loading.
 * Obsidian plugin lifecycle and host orchestration for indexing, navigation and vault mutations. Portable owners determine semantics; this host boundary supplies effects, cleanup and localized product feedback. Native metadata events request finite visible presentation repair independently of semantic readiness. Passive document synchronization preserves the current representation of exact matching native destinations; explicit opening and source inspection retain their separate navigation contracts. Support reporting projects retained facts without starting index work; this lifetime owns its bounded recorder and native report dialogs. Per-note Markdown zoom preferences follow Vault rename/delete events independently of index readiness.
 * Remote node image consent publishes synchronously before persistence and never requests semantics.
 * Deletion retains canonical/native endpoint identity across refreshed display facades and explains
 * surviving placeholder references through the existing native source-navigation dialog.
 * Style-manager drafts commit on the settings disk queue before live publication; style-only
 * completion refreshes cached presentation without clearing or reacquiring semantic scopes.
 * Durable/live publication releases editors through one bounded optional-refresh completion lease;
 * pending native work neither replays disk writes nor accumulates one task per settings edit.
 * Appearance identities use that same queue. Unsupported color containers persist verbatim and
 * remain read-only; palette validation and semantic-cycle checks precede any durable write.
 * Committed base-color upgrades use a native notification modal; acknowledgment shares the
 * library metadata queue and unload preserves undismissed notifications for the next startup.
 * Unsuccessful source-backed startup adoption reports incomplete coverage rather than implying
 * that index preparation is still running; settled source/semantic recovery coalesces through
 * the existing initial-index owner and never grants semantic write authority by notification.
 * File deletion captures its ontology-cleanup preference before consent; settings navigation
 * cancels that approval, and concurrent preference changes require a fresh deletion request.
 * Missing Hidden configuration offers an explicitly approved unused property or exact settings
 * navigation. Configuration persists before policy publication and never reassigns existing fields.
 * Surface registration releases menus in its captured rendering document before migration/close retires that realm.
 * Each native Plex owns its sync intent, center, suppression and pending follow. Managed and
 * ordinary destinations share the native-open queue; parallel App observations cannot reopen one destination twice.
 * Existing adjacent tabs enter Sidecar ownership only through explicit directional attachment; geometry offers eligibility without acquiring or resizing a pane.
 * Deletion captures bounded pre-trash property/body approval, writes only confirmed fields and retains
 * partial commits. Deletion Hidden covers captured resolved spellings and observed native unresolved
 * coordinates without guessing identities. Additive Hidden consent shares coherent source publication;
 * originating graph/details owners retire pending dialogs while plugin lifetime owns saved work.
 * Its foreground write lease ends before lower-priority source publication can checkpoint.
 * Folder/tag notices supply complete literal references to the shared localization formatter.
 * Native fold sessions hide only a verified two-group pair; captured recovery and ownership epochs
 * restore before native reveal, release, migration or teardown without persisting zero dimensions.
 * New-file relationship additions persist against native file identities independently of semantic
 * indexing; current host metadata drives subsequent graph reconciliation and editor completion.
 * Creation dialogs choose vault-relative destinations from folder metadata; explicit placeholder
 * relocation approves bounded native reference occurrences and retains partial-write recovery locally.
 * Device-specific startup admission and strategy are captured once; actual views and explicit work
 * share the existing initialization owners. Dormant native changes retain coalesced validity fences.
 * Active native-view/window focus only adjusts background pacing after initial readiness; startup
 * retains its original throughput and focus never retires index progress.
 * Fresh restore inventory retires unchanged native create notifications only under their exact
 * identity/path/stat/event proof; dormant semantic edits and destructive changes retain reconciliation.
 * Ontology text drafts persist one guarded field through the existing settings queue before live
 * semantic publication; slow refresh remains outside the disk queue and cannot replay failed saves.
 * New-file after-saving choices reuse surface-owned editor actions and exact native tab/Sidecar destinations; bounded readiness waits settle on unload.
 * Explicit daily calendar/gap requests walk only the configured native journal tree; creation and
 * linking retain shared template/confirmation/composer owners and separate chronological field memory.
 */
import { registerFileMenus, type FilePlexNode, type FilePlexTarget } from "./adapters/obsidian/fileMenu";
import {installNativeStartupGate} from "./adapters/obsidian/nativeStartupGate";
import {groupRelationshipSourceOccurrences} from "./ui/features/relationshipSourceOccurrences";
import {moveSavedPin, savedPinEntries, fixedPinPaths, isPeriodicPin, type PinPeriod, type SavedPinMove} from "./core/plex/savedPins";
import {isSavedCanvasDestination, isSavedNodeDestination, remapSavedNavigationDestination, sameSavedNavigationDestination, savedNodeHistory, savedNodePath, type SavedCanvasDestination, type SavedNodeDestination} from "./core/plex/savedCanvasDestination";
import {resolveSavedPins, setPeriodicPinEnabled, type PeriodicPinRuntime, type PeriodicPinConfiguration, type ResolvedSavedPin} from "./core/plex/periodicPins";
import {MoveNodeModal} from "./ui/MoveNodeModal";
import {graphFolder} from "./adapters/obsidian/graphFolder";
import {CreatePeriodicNoteModal, type DailyCreationGapOffer} from "./ui/CreatePeriodicNoteModal";
import {createPeriodicPinRuntime} from "./adapters/obsidian/periodicPins";
import {createConfiguredDailyNote} from "./adapters/obsidian/dailyNotes";
import {readDailyPinSettings} from "./adapters/obsidian/dailyNotes";
import {collectDailyNotes, dailyNoteDate, dailyNotePath, dailyNoteCreationTarget, dailyEntryForDate, dailyNotesSettingsCurrent, type DailyNoteEntry} from "./adapters/obsidian/dailyNoteNavigation";
import {deletedFileNavigationTarget} from "./adapters/obsidian/deletedFileNavigation";
import {ATTACHMENT_VISIBILITY_KEYS, reconcileAttachmentVisibility, type AttachmentVisibilitySettings} from "./core/plex/attachmentVisibility";
import {calendarDay, calendarDayKey, todayJournalGap, shiftCalendarDay, adjacentJournalEntry, missingJournalDirections, type JournalDirection} from "./core/plex/calendarDates";
import {DailyNoteCalendarModal} from "./ui/DailyNoteCalendarModal";
import {FileCreationAutomation} from "./adapters/obsidian/fileCreationAutomation";
import { drawingAutomation, drawingTemplateOptions } from "./adapters/obsidian/drawingTemplates";
import type {PublishModal} from "./adapters/obsidian/PublishModal";
import type {PublicationProfiles} from "./application/publish/profiles";
import type {PublicationExportPreferences} from "./application/publish/exportPreferences";
import {PublicationSitePreview} from "./adapters/obsidian/publishSitePreview";
import {markdownTemplateFiles, prepareMarkdownTemplate, type ExplicitCreationTemplate} from "./adapters/obsidian/creationTemplates";
import {viewLabel} from "./ui/plexViews/labels";
import {startupIndexPolicy} from './core/plex/startupIndexPreferences';
import { tagMembershipPair } from "./ui/structuralConnectionActions";
import {SettingsReconciliation, type SettingsSnapshot, type SettingsWriteIntent} from "./adapters/obsidian/settingsReconciliation";
import {assertExternalSettingsRecord} from "./adapters/obsidian/settingsInput";
import { graphTagValue } from "./adapters/obsidian/tagMembership";
import { nativeTagRename } from "./adapters/obsidian/nativeTagRename";
import { TagRenameActions, type TagRenameSettingsEdit } from "./ui/TagRenameActions";
import { tagRenameSettings } from "./core/plex/tagRenameSettings";
import { reparentedTagPath } from "./core/graph/tagPaths";
import { StructuralNodeDropActions, tagHierarchyDrop, type StructuralDropOptions } from "./ui/StructuralNodeDropActions";
import { mergeGraphLensDefinitions } from "./lens/GraphLens";
import {facetLibrary} from "./core/plex/views/facets/configuration";
import {applyPortableImport, PortableSharingCapacityError, type PreparedImport, type SharingState} from "./core/plex/sharing/transfer";
import { appearanceColorReferences } from "./core/contracts/appearance";
import { requireNamedColor } from "./core/plex/colorEditing";
import * as appearanceThemes from "./core/plex/appearanceThemes";
import {editOntologyDescriptions,ontologyDescription,type OntologyDescriptions} from './core/contracts/ontologyReadModel';
import {createPublicApi, type KplexPublicApi, type PublicApiOwner} from './publicApi/createPublicApi';
import {CONFIGURATION_ROOTS, matchesConfigurationPatch, type ConfigurationPlan, type ConfigurationState} from './application/configurationEdits';
import {PublicApiError} from './application/publicApiContracts';
import {publishPublicApiWindows} from './adapters/obsidian/publicApiWindow';
import type {PublicCanvasRegistry} from './application/PublicCanvasRegistry';
import {ontologyConfiguration, assignOntologyField, applyOntologyEdit, ontologyEndpointState, editOntologyEntries, ONTOLOGY_GROUPS, ONTOLOGY_ROLE_GROUP, type OntologyConfiguration, type OntologyConfigurationInput, type OntologyEdit} from './core/contracts/ontologyConfiguration';
import {prepareOntologyBatch,type OntologyBatchEdit,type OntologyBatchPlan} from './core/contracts/ontologyBatch';
import type {StyleEditorModal} from "./ui/StyleEditorModal";
import {NotificationModal} from "./ui/NotificationModal";

import { FileView, ItemView, MarkdownView, Menu, Notice, Platform, Plugin, TFile, TFolder, apiVersion, getLanguage, getAllTags, getFrontMatterInfo, normalizePath, parseYaml, type Editor, type HoverParent, type WorkspaceLeaf } from "obsidian";
import { captureSettingsPolicy, classifySettingsChange, isStyleOnlySettingsChange, type SettingsPolicy } from "./core/graph/settingsPolicy";
import {builtInCanvasViewSettings} from "./ui/plexViews/settingsContributions";
import {editViewConfigurationAt, migrateViewConfiguration, readViewConfiguration, readViewConfigurationAt, resetViewConfiguration,
  viewConfigurationOwnerDomains, viewConfigurationUpdateDomain, type ViewConfigurationAddress, type ViewConfigurationEdit,
  type ViewConfigurationExpected, type PlexViewConfiguration} from "./core/plex/views/configuration";
import {configurationJson} from "./core/plex/views/configurationValues";
import { removeMarkdownZoomModes, renameMarkdownZoomModes } from "./core/plex/markdownZoomPreferences";
import { GraphIndex } from "./index/GraphIndex";
import type { StartupMarkdownChanges } from "./index/GraphBuilder";
import type { GraphBuildRequest } from "./application/GraphBuildDiagnostics";
import { INDEX_WORK_PRIORITY } from "./index/ForegroundWorkScheduler";
import {SavedSettingsRefresh} from "./adapters/obsidian/savedSettingsRefresh";
import { DEFAULT_SETTINGS, KplexSettingTab, migrateAndMergeSettings, importExcaliBrainGraphSettings, type DocumentSyncMode, type KplexSettings, type KplexLayoutProfile, type KplexViewSurface, type SidecarPosition, type StyleSettingsDraft, type StyleCommitResult, type EditableHierarchyKey } from "./settings";
import { STYLE_SETTINGS_KEYS } from "./core/contracts/appearance";
import { cyclicSemanticColorSlots, migrateColorPreferences } from "./core/plex/colorPreferences";
import { KPLEX_VIEW_TYPE, KPLEX_SIDEPANEL_VIEW_TYPE, KplexView, KplexSidepanelView } from "./ui/KplexView";
import {ELASTIC_VIEW_ID} from "./core/plex/views/elastic/configuration";
import {KPLEX_YOUTUBE_VIEW_TYPE, KplexYouTubePlayerView} from "./ui/KplexYouTubePlayerView";
import {youtubeEmbed} from "./ui/features/urlEmbed";
import { nativeLeafId, type KplexDocumentSession, type DocumentFollowIntent } from "./ui/KplexDocumentSession";
import { RelationModal, type RelationModalOptions } from "./ui/RelationModal";
import { NewRelatedNoteModal, type RelatedNoteInvocation } from "./ui/NewRelatedNoteModal";
import {sanitizeGenericRelationshipSelection, type GenericRelationshipSelection} from "./core/plex/relationshipMemory";
import { CreateFolderNoteModal } from "./ui/CreateFolderNoteModal";
import {eligibleRelationshipOwner} from "./adapters/obsidian/relationshipOwner";
import {EXTERNAL_IMPORT_LIMITS, type ExternalImportPayload} from "./adapters/obsidian/externalFileImport";
import {ExternalFileImportBatchModal} from "./ui/ExternalFileImportBatchModal";
import { MaterializeGhostModal, type GhostMaterializationKind, type GhostMaterializationLocation } from "./ui/MaterializeGhostModal";
import { DeleteFolderConfirmationModal, DeleteNodeConfirmationModal, RemainingNodeReferencesModal, HideRelationshipModal, type DeleteNodePreview, type DeleteSourcePreview, type RemainingNodeReference } from "./ui/DeleteNodeModal";
import { navigatePluginSettings } from "./adapters/obsidian/settingsNavigation";
import type {ElementStyleSource, StandardStyleKey} from "./core/contracts/styleSource";
import { suggestHiddenProperty } from "./adapters/obsidian/hiddenPropertyName";
import { LinkDirection, RelationType, type GateRole, type GraphPage, type RelationshipRole } from "./types";
import { OntologySuggester } from "./editor/OntologySuggester";
import { isWebViewerAvailable, openExternalUrl } from "./adapters/obsidian/externalUrl";
import {isObsidianUri} from "./adapters/obsidian/urlIdentity";
import { normalizeFieldName, parseBodyMetadata, iterateLinkReferencesFromValue } from "./core/parser/metadata";
import { extractLinksFromValue, iterateResolvedLinksFromValue } from "./index/fieldParser";
import type { RelationEvidence } from "./index/RelationEvidence";
import { AddToOntologyModal, type OntologyAssignmentRole } from "./ui/AddToOntologyModal";
import { NoteTypeModal } from "./ui/NoteTypeModal";
import {NoteTypeReviewModal} from "./ui/NoteTypeReviewModal";
import {validNodeProperties, nodePropertyRows, nodePropertyType, type NodeProperty, type NodePropertiesEdit} from "./core/plex/nodeProperties";
import type {CreationMetadata} from "./application/creationProperties";
import {applyCreationProperties} from "./adapters/obsidian/creationProperties";
import type {NoteTypeSelection} from "./adapters/obsidian/tagNoteType";
import {canShowFileProperties, showFileProperties} from "./adapters/obsidian/fileProperties";
import { activeLayoutProfile, effectiveViewSettings, layoutProfileKey } from "./ui/viewProfile";
import { mergeTypographyOverride, resetTypographyOverride as resetDeviceTypography, type TypographyField, type TypographyValues } from "./core/plex/typographyPreferences";
import { persistedLayoutDeviceClass, type PersistedLayoutDeviceClass } from "./core/plex/viewPresentation";
import { readObsidianPresentationEnvironment } from "./adapters/obsidian/presentationEnvironment";
import { createObsidianTranslator } from "./adapters/obsidian/localization";
import { createTranslator, type Translator } from "./lang";
import { isGraphTabCommandAvailable, isGraphSplitCommandAvailable, isPopoutCommandAvailable, primaryOpenSurface } from "./core/plex/viewPresentation";
import { createAdjacentFileLeaf } from "./adapters/obsidian/adjacentFileLeaf";
import {canIndexPath, canIndexNodePath, indexedFiles as filterIndexFiles, installIndexPathPolicy, moveChangesIndexPathPolicy,
  obsidianExcludedFilePatterns, watchObsidianExcludedFiles} from "./adapters/obsidian/indexPathPolicy";
import {actionEditsCanvas} from "./application/CanvasEditMode";
import { isEmbeddedMarkdownLeaf } from "./adapters/obsidian/embeddedMarkdownLeaf";
import {CanvasPropertyAssignmentActions, type CanvasPropertyAssignmentRequest} from "./ui/CanvasPropertyAssignmentActions";
import type {PlexPropertyAssignment} from "./core/plex/views/propertyAssignment";
import { StartupDiagnostics } from "./adapters/obsidian/startupDiagnostics";
import { writeRelationshipMetadata, SavedRelationshipPendingError, relationshipMetadataPayload } from "./adapters/obsidian/relationshipMetadataWrite";
import {createReciprocalWriteReceipt, hasIndependentFrontmatterDeclarations, reciprocalOntologyFields, type ReciprocalOntologyFields} from "./adapters/obsidian/reciprocalRelationshipWrite";
import { SOURCE_DECODE_BUDGET_BYTES } from "./index/SourceFacts";
import { perfNow } from "./util/perf";
import {captureIndexDiagnostics} from "./adapters/obsidian/indexDiagnosticsReport";
import {createDiagnosticJson, wrapDiagnosticJson} from "./application/supportReport";
import {IndexingHistory} from "./application/IndexingHistory";
import {createIndexingHistoryStorage} from "./index/IndexedDbCache";
import type { IndexingActivityCapture } from "./application/IndexingActivity";
import { SessionEventRecorder } from "./application/SessionEventRecorder";
import { SupportClipboardSession } from "./application/supportClipboard";
import {NodeLinkClipboard} from "./adapters/obsidian/nodeLinkClipboard";
import {resolveNodeDeepLink} from "./adapters/obsidian/nodeDeepLink";
import {LocalVideoThumbnails} from "./adapters/obsidian/localVideoThumbnails";
import {contentVisibilityPatch, type ContentVisibilityKey, type ContentVisibilityScope} from "./core/plex/contentVisibility";
import { SupportReportModal } from "./adapters/obsidian/SupportReportModal";
import { readSupportCustomizations } from "./adapters/obsidian/supportEnvironment";
import { PartialRelatedFileError } from "./adapters/obsidian/relatedFileOutcome";
import { capturePlaceholderRelocation, applyPlaceholderRelocation, assertPlaceholderRelocationTarget, placeholderReference, type PlaceholderRelocation } from "./adapters/obsidian/placeholderRelocation";
import { ActionManager, type ActionContext, type ActionImplementations, type SidecarFoldRoute, type SidecarFoldTarget } from "./application/ActionManager";
import { frontmatterDeclarationKey } from "./application/frontmatterUnlink";
import {selectConnectionOntology, type ConnectionOntologySelection} from "./application/connectionOntology";
import { ACTION_BY_ID, ACTION_RELATION_ROLES, type ActionId, type ActionOutcome, type ActionRequest, type Availability } from "./core/plex/actions";
import { compileActionBindings, migrateActionPreferences, sanitizeActionPreferences, type ActionPreferencesV1 } from "./core/plex/actionPreferences";
import { createActionCommandPublisher, type ActionCommandPublisher } from "./adapters/obsidian/actionCommands";
import { actionNodeRef, resolveActionPage } from "./adapters/obsidian/actionNode";
import {creationAfterSavingActions, effectiveCreationAfterSaving, effectiveCreatedNoteDestination, sanitizeCreationAfterSaving, type CreationAfterSavingAction, type CreatedNoteContext, type CreatedNoteDestination} from "./core/plex/createdNoteDestination";
import type {CreatedNoteCompletionControl} from "./ui/features/CreationCompletionSelect";
import type {CreationTypeTabControl} from "./ui/features/CreationTypeTabs";
import { translateActionText } from "./ui/actionPresentation";
import { ActionTargetPicker } from "./ui/ActionTargetPicker";
import { PlexFoldSession, plexFoldIdentity, type PlexFoldCandidate } from "./ui/PlexFoldSession";

/** Public build-time identity; finite source harnesses may omit the esbuild replacement. */
declare const __KPLEX_BUILD_ID__: string;

type LoadAwareView = FileView & { _loaded?: boolean };
/** An accepted native open survives queue retirement; only its exact owner may publish completion. */
type DocumentSyncRequest = {
  leaf: WorkspaceLeaf; file: TFile | null; filePath: string | undefined; url: string | null;
  pending: boolean; nativeCompletion: Promise<void>; nativeFile: TFile | null; previousNativeFile: TFile | null;
  nativeUrl: string | null; previousNativeUrl: string | null;
};
/** Captured explicit navigation uses the same native queue while preserving source/focus intent. */
type DocumentOpenIntent = {active: boolean; sourceMode?: boolean; line?: number; subpath?: string; markdown?: boolean};
type DocumentTarget = Pick<GraphPage, "file" | "url">;

type SidecarFootprint = {
  width: number;
  height: number;
  hostShare: number;
  ownerDocument: Document;
};

export type RelationshipSourceSection = {
  id: string;
  path: string;
  startLine: number;
  endLine: number;
  label: string;
  text: string;
  sourceKind: RelationEvidence["sourceKind"];
  /** Exact physical coordinates, independent of the wider displayed paragraph. */
  occurrence?: Readonly<{start: number; end: number; line: number}>;
  /** Located cards remain useful even when another native property occurrence is ambiguous. */
  incomplete?: boolean;
};

/** Native metadata locations may contain both body spans and frontmatter property ranges. */
type RelationshipEvidenceLocations = Array<{path: string; line: number; label: string; start?: number; end?: number}> & {incomplete?: boolean};
type RelationshipPropertyLocation = {start: number; end: number; startOffset?: number; endOffset?: number};

/** Confirmation authority for one physical property; replacement files never inherit approval. */
export type FrontmatterUnlinkExpectation = Readonly<{
  storage: TFile;
  target: TFile | null;
  storagePath: string;
  targetPath: string;
  fieldKey: string;
  declarationKey: string;
  viewSourcePath: string;
  viewTargetPath: string;
}>;

/** Bounded native approval for changing the one property or reciprocal pair shown by a connection. */
export type ConnectionOntologyChange = Readonly<{
  selection: ConnectionOntologySelection;
  expectations: readonly FrontmatterUnlinkExpectation[];
  configurationSignature: string;
}>;

/** A writing adapter signals commitment only after the existing canonical pair publication. */
export type RelationshipWriteResult = { state: "saved-published"; page: GraphPage } | { state: "unavailable" };
/** Cross-file reversal never calls an incomplete disk operation an unsaved connection. */
export type RelationshipReversalResult = {state: "reversed"} | {state: "pending"; stage: "replacement" | "removal"};

const isUnknownRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const MANAGED_CREATED_PATH_TTL_MS = 4_000;
const RECENT_LEAF_HISTORY_LIMIT = 20;

type RecentIndexedNavigationTarget = {
  leaf: WorkspaceLeaf;
  path: string;
  file: TFile | null;
};

/** Path-free admission of the latest interrupted warm preview. Only the live source
 * inventory determines compiler readiness, independently of this diagnostic receipt. */
type StartupJoinReceipt = {
  outcome: "inactive" | "preview" | "native" | "waiting" | "ready" | "incomplete" | "failed" | "deadline" | "cancelled";
  waits: number;
  handoffs: number;
  elapsedMs: number;
};

/** Finite appearance intents cross the same settings queue; initialization/import never add another writer. */
type StyleCommitOptions = Readonly<{themeAction?: appearanceThemes.AppearanceThemeAction; legacyImport?: unknown; initializeThemes?: {existing: boolean; adoptNativeBase?: boolean; notifyMigration?: boolean};
  /** Optional node details share a durable Save with appearance, while remaining outside themes. */
  nodePropertiesEdit?: NodePropertiesEdit;
  /** Retarget the latest tag-backed settings in the same queued write as rename preferences. */
  tagRename?: TagRenameSettingsEdit;
  /** Optional registered-view leaf joins the same atomic appearance/dependency snapshot. */
  canvasViewEdit?: Readonly<{id: string; address: ViewConfigurationAddress; value: unknown; expected: ViewConfigurationExpected; current: () => boolean}>;
  /** Apply a reviewed finite set of settings domains through this same transaction. */
  reviewedConfiguration?: Readonly<{plan: ConfigurationPlan; current: () => boolean}>;
  /** Imperative compatibility callers may replace a coherent root/library pair that still differs from disk. */
  persistExistingChanges?: boolean}>;

export default class KplexPlugin extends Plugin {
  /** Coalesce simultaneous explicit reversals of one declaration; settled work retains no files or UI. */
  private readonly relationshipReversals = new Map<string, Promise<RelationshipReversalResult>>();
  /** Clipboard receipts live only as long as this native plugin instance. */
  nodeLinkClipboard?: NodeLinkClipboard;
  /** One transient local decoder/cache for every canvas and native window. */
  localVideoThumbnails?: LocalVideoThumbnails;
  /** Versioned trusted automation surface; settings-based reads precede graph hydration. */
  api:KplexPublicApi|null=null;
  /** Public discovery leases contain callbacks only; native sessions retain actual canvas state. */
  publicCanvases!:PublicCanvasRegistry;
  private publicApiOwner:PublicApiOwner|null=null;
  private disposePublicApiWindows:(()=>void)|null=null;
  /** Committed render adapters stamp their frame without retaining settings or acquiring graph facts. */
  readPublicApiRevision():import('./application/publicApiContracts').PublicApiRevision {
    return this.publicApiOwner?.revisions()??{semantic:0,source:0,configuration:0};
  }
  /** Finite native Settings composition; tests may construct an independent registry, never register production extensions dynamically. */
  readonly viewSettingsRegistry = builtInCanvasViewSettings;
  settings: KplexSettings = DEFAULT_SETTINGS;
  index!: GraphIndex;
  private initializationComplete = false;
  private resolveInitialization: ((ready: boolean) => void) | null = null;
  private readonly initializationReady = new Promise<boolean>(/** The plugin lifetime owns terminal readiness, including unload before native data resolves. */ resolve => {this.resolveInitialization = resolve;});
  private initializationTask: Promise<void> | null = null;
  private readonly initializationSourceChanges = new Map<TFile, string | undefined>();

  /** Native plugin CSS loading can finish after teardown; immediately release any late resource registration. */
  override register(callback: Parameters<Plugin["register"]>[0]): void {
    if (this.unloading) {callback();return;}
    super.register(callback);
  }

  /** Await saved settings and registered services; false means initialization failed or this instance retired. This never waits for semantic indexing. */
  whenInitialized(): Promise<boolean> {return this.unloading ? Promise.resolve(false) : this.initializationReady;}

  /** Release every initialization waiter once without publishing defaults as an initialized configuration. */
  private finishInitialization(ready: boolean): void {
    const resolve = this.resolveInitialization;if (!resolve) return;
    this.initializationComplete = ready;this.resolveInitialization = null;resolve(ready);
  }
  /** Shared action engine; React surface ports retain their own state and owning document. */
  actionManager!: ActionManager;
  private actionPublisher: ActionCommandPublisher | null = null;
  private publishModal: PublishModal | null = null;
  private openingPublish = false;
  private readonly actionPreferenceListeners = new Set<() => void>();
  private readonly actionSurfaceHosts = new Map<string, { generation: number; leaf: WorkspaceLeaf }>();
  private readonly actionWindows = new WeakMap<Window, string>();
  private actionWindowSequence = 0;
  private actionInvocationSequence = 0;
  private readonly actionEditors = new Map<string, Editor>();
  private readonly actionDialogs = new Map<{ close(): void }, { surfaceId?: string; generation?: number; hostLeaf?: WorkspaceLeaf }>();
  private appearanceMigrationDialog: NotificationModal | null = null;
  /** The host owns Settings navigation; the tab owns rendered shortcut controls and cleanup. */
  private settingsTab: KplexSettingTab | null = null;
  private settingsTabRegistrationTimer: number | null = null;
  private settingsTabRegistered = false;
  private periodicPinRuntime: PeriodicPinRuntime | null = null;
  private periodicPinTimer: number | null = null;
  private periodicPinSignature: string | null = null;
  private actionPreferenceQueue: Promise<void> = Promise.resolve();
  private settingsWriteQueue: Promise<void> = Promise.resolve();
  private readonly publicationPreview = new PublicationSitePreview();
  private savedSettingsRefresh: SavedSettingsRefresh | undefined;
  private settingsReconciliation?: SettingsReconciliation;
  private settingsWriteContext?: {intent: SettingsWriteIntent; before: SettingsSnapshot};
  private externalSettingsPending = false;
  private externalSettingsQueued = false;
  private externalSettingsRefresh = 0;
  private externalSettingsNeedsSemantic = false;
  private externalSettingsFailureNotified = false;
  private externalSettingsReceived = false;
  private externalSettingsRetryTimers = new Map<number, () => void>();
  private appearanceThemeActivation = 0;
  private appearanceThemeListeners = new Set<() => void>();
  /** A future version remains intact on disk; editing its conservative fallback is disabled. */
  actionPreferenceUnsupportedVersion: number | undefined;
  actionPreferenceMigrationSkipped: readonly ActionId[] = [];
  actionPreferenceMigrationIssueCount = 0;
  private savedSettingsPolicy: SettingsPolicy | null = null;
  translator: Translator = createTranslator("en");
  private rebuildTimer: number | null = null;
  private indexDirty = true;
  private legacyDocumentSessionClaimed = false;
  private lastDocumentLeaf: WorkspaceLeaf | null = null;
  /** Chronological session history of active leaves, oldest to newest. */
  private recentLeafHistory: WorkspaceLeaf[] = [];
  private readonly hoverParent: HoverParent = { hoverPopover: null };
  private reactiveIndexListenersRegistered = false;
  private preRestoreUncoveredChanges = false;
  /** Initial discovery is retired only after a source-fenced compatible-cache repair. */
  private preRestoreInventoryCreatePaths: Set<string> | null = null;
  private readonly preRestoreActualMarkdownChanges = new Set<string>();
  private readonly preRestoreReasons = new Map<string, number>();
  private readonly preRestoreMarkdownPaths = new Map<string, number>();
  /** A dormant observation protects later non-create events through admission's asynchronous setup. */
  private preRestoreHadDormantEvent = false;
  private readonly preRestoreDormantReasons = new Set<string>();
  private readonly preRestoreDormantMarkdownPaths = new Set<string>();
  /** Coalesce create observations by path; immutable tokens distinguish discovery from later identity/stat drift. */
  private readonly preRestoreCreatedItems = new Map<string, {
    item: TFile | TFolder; reason: string; revision: number; mtime: number | null; ctime: number | null; size: number | null;
  }>();
  private preRestoreListenerCleanup: (() => void) | null = null;
  private openKplexViews = 0;
  private indexViewOpened = false;
  private lastIndexForeground: boolean | null = null;
  private layoutReady = false;
  private startupIndexPolicy: ReturnType<typeof startupIndexPolicy> = {device: "desktop", beforeView: true, mode: "eager"};
  private indexPreparationTask: Promise<void> | null = null;
  private indexPreparationAdmitted = false;
  private explicitIndexPreparationRequested = false;
  private indexSearchPrimed = false;
  private pathPolicyChanging = false;
  private indexPathSignature = "";
  private readonly layoutReadyWaiters = new Set<() => void>();
  private readonly createdEditorWaits = new Map<number, () => void>();
  private readonly folderTrashInFlight = new WeakSet<TFolder>();
  private metadataStabilized = false;
  private metadataStabilityPromise: Promise<number> | null = null;
  private readonly indexBacklogReasons = new Set<string>();
  /** Exact generic creation observation; unrelated metadata cannot retain an already covered create. */
  private pendingCreateRevision = 0;
  private indexDirtyRevision = 0;
  private rebuildTask: Promise<void> | null = null;
  private incompleteAutomaticBuild: Readonly<{ index: GraphIndex; revision: number; sourceReady: boolean; startupTopology: number | null;
    warmTopology?: number; policyRevision?: number; maintenance?: number; quietMs?: number; processed?: number;
    retryNativeBinding?: boolean }> | null = null;
  private initialIndexMarkdownChanges: StartupMarkdownChanges | null = null;
  private initialIndexQuietMs = 0;
  private startupGraphQuietUntil = 0;
  private visibleMetadataTimer: number | null = null;
  private readonly visibleMetadataPaths = new Set<string>();
  private unloading = false;
  private readonly fileCreationAutomation = new FileCreationAutomation(this.app, {
    waiting: () => {const notice = new Notice(this.translator("note.applyingTemplate"), 0); return () => notice.hide();},
    unavailable: () => this.translator("note.templateIntegrationUnavailable"),
    cancelled: () => this.translator("addRelated.endpointChanged"),
  });
  private initialIndexTask: Promise<void> | null = null;
  /** Release only the startup observer. The source owner retains its independent lifetime. */
  private initialIndexSourceRelease: (() => void) | null = null;
  private initialIndexJoin: StartupJoinReceipt | undefined;
  /** A decoded presentation can outlive its repair proof. Retain startup ownership until
   * source adoption publishes, along with a fixed-size receipt for this one handoff. */
  private initialIndexRepairRecovery?: {
    index: GraphIndex; started: number; ready?: number; build?: number;
    adoptions: number; signals: number; resumes: number; builds: number;
  };
  /** One intact cache repair can wait for its current writer or retry a stalled source closure. */
  private initialIndexDeferred: Readonly<{ index: GraphIndex; revision: number; reason: "busy" | "source-pending" }> | null = null;
  private initialIndexComplete = false;
  private initialSourceIndexIncomplete = false;
  /** One latest meaningful recovery signal; the normal initial-index task still owns adoption. */
  private initialSourceRecovery: Readonly<{ index: GraphIndex; key: string; isCurrent: () => boolean }> | null = null;
  private initialSourceRecoveryTask: Promise<void> | null = null;
  /** In-memory guard against duplicate claims while the persisted one-time startup guidance flag saves. */
  private startupIndexInfoBubbleClaimed = false;
  private snapshotRestoreTask: Promise<{ restored: boolean; fresh: boolean; createdAt: number | null; partial?: boolean }> | null = null;
  private readonly sidecarLeaves = new Map<WorkspaceLeaf, WorkspaceLeaf>();
  /** One managed leaf serializes native opens; newer targets retire queued mode/persistence and known older file-open echoes. */
  private readonly passiveSidecarSyncRequests = new WeakMap<WorkspaceLeaf, DocumentSyncRequest>();
  private readonly nativeDocumentRequests = new WeakMap<WorkspaceLeaf, DocumentSyncRequest>();
  private readonly sidecarMovingHosts = new Set<WorkspaceLeaf>();
  /**
   * Obsidian restores workspace leaves asynchronously. During that short window its
   * "most recent" leaf can be the first serialized tab rather than the tab the user
   * actually had linked to K-Plex. Suppress normal recent-tab following until the
   * persisted sidecar/link ownership has had time to reconnect.
   */
  private startupInitializing = true;
  private startupInitializationTimer: number | null = null;
  private readonly linkedLeafHighlightTimers = new Map<HTMLElement, { viewWindow: Window; timer: number }>();
  private readonly collapsedPlexHosts = new Map<WorkspaceLeaf, PlexFoldSession>();
  /** Incarnation metadata only; existing Sidecar and fold maps remain the sole owner inventories. */
  private readonly plexFoldRevisions = new WeakMap<WorkspaceLeaf, number>();
  private readonly sidecarListeners = new Set<() => void>();
  private readonly navigationListeners = new Set<(path: string, hostLeaf?: WorkspaceLeaf, reroot?: boolean) => void>();
  private readonly folderDeletionListeners = new Set<(folder: string, started: number) => void>();
  private readonly searchFocusListeners = new Map<WorkspaceLeaf, () => void>();
  private readonly nodeFlairListeners = new Set<(path: string) => void>();
  private readonly linkedNodeFeedback = new Map<WorkspaceLeaf, (origin: GraphPage, target: GraphPage) => void>();
  private readonly indexStatusListeners = new Set<() => void>();
  /** Lazily established Markdown total; known membership changes maintain it without vault enumeration. */
  private cachedMarkdownFileCount: number | null = null;
  private readonly kplexVisibilityListeners = new Set<() => void>();
  private visibleKplexLeaves = new Set<WorkspaceLeaf>();
  private lastIndexStatusKey = "";
  private lastStartupProgressNotification = 0;
  private readonly graphLensListeners = new Set<(lenses: KplexSettings["graphLenses"]) => void>();
  private readonly managedMetadataWrites = new Map<string, number>();
  /** Pending saved relationship observers release on unload, rename/delete or actual convergence. */
  private readonly relationshipWriteCancels = new Set<() => void>();
  private structuralDrops: StructuralNodeDropActions | null = null;
  private tagRenames?: TagRenameActions;
  private canvasPropertyAssignments: CanvasPropertyAssignmentActions | null = null;
  /** Paths suppress the synchronous vault:create rebuild; object identity protects optimistic UI. */
  private readonly managedCreatedPaths = new Map<string, number>();
  private readonly managedCreatedFiles = new WeakSet<TFile>();
  private readonly createdNotesAwaitingMetadata = new WeakSet<TFile>();
  /** Markdown files whose metadata/body changed since the last published graph. */
  private readonly dirtyMarkdownPaths = new Set<string>();
  /** Rename-only metadata notifications are semantic no-ops when mtime/size are unchanged. */
  private readonly renameMetadataSuppressions = new Map<string, { mtime: number; size: number; until: number }>();
  /** Parent and child deletion events may overlap; count each physical Markdown identity once. */
  private readonly deletedMarkdownFiles = new WeakSet<TFile>();
  private activeKplexMenu: Menu | null = null;
  private activeKplexMenuDocument: Document | null = null;
  private activeKplexMenuLeaf: WorkspaceLeaf | null = null;
  /** A native hide can precede this window listener within the same Escape dispatch. */
  private justClosedKplexMenu: { leaf: WorkspaceLeaf | null; document: Document } | null = null;
  private kplexMenuReleaseTimer: number | null = null;
  /** Cancel the owning menu without letting the same Escape move focus to a previous native file tab. */
  private readonly kplexMenuEscapeKeyDown = (event: KeyboardEvent): void => {
    if (event.key !== "Escape" || (!this.activeKplexMenu && !this.justClosedKplexMenu)) return;
    const leaf = this.activeKplexMenuLeaf ?? this.justClosedKplexMenu?.leaf;
    event.preventDefault();
    event.stopImmediatePropagation();
    this.dismissKplexMenu();
    if (leaf?.view.containerEl.isConnected && (leaf.view.getViewType() === KPLEX_VIEW_TYPE
      || leaf.view.getViewType() === KPLEX_SIDEPANEL_VIEW_TYPE)) {
      this.app.workspace.setActiveLeaf(leaf, { focus: true });
    }
  };
  /** Close a tracked menu on outside input while allowing its own items to receive their click. */
  private readonly kplexMenuOutsidePointerDown = (event: PointerEvent): void => {
    const target = event.target && typeof event.target === "object" && "closest" in event.target
      ? event.target as Element
      : null;
    if (target?.closest(".menu")) return;
    this.dismissKplexMenu();
  };

  private runningKplexSettings(): unknown {
    // Obsidian does not currently expose the community-plugin registry as public API. The
    // legacy ExcaliBrain plugin does expose its loaded settings on the plugin instance, so keep
    // this guarded bridge isolated here. K-Plex has its own manifest id (k-plex), allowing both
    // plugins to run side by side during migration.
    type RuntimePlugin = Plugin & { settings?: unknown };
    type PluginManagerBridge = { plugins?: Record<string, RuntimePlugin> };
    const manager = (this.app as unknown as { plugins?: PluginManagerBridge }).plugins;
    const legacy = manager?.plugins?.excalibrain;
    if (!legacy || legacy === (this as unknown as RuntimePlugin)) return null;
    return legacy.settings ?? null;
  }

  readonly startupDiagnostics = new StartupDiagnostics();

  /** Separate best-effort meta storage cannot delay startup or change index storage health. */
  private startIndexingHistory(): void {
    try {
      const owner = window;
      const history = new IndexingHistory(createIndexingHistoryStorage(this.app.vault.getName()), {
        now: () => owner.performance.now(), wallTime: () => Date.now(),
        schedule: (callback, milliseconds) => owner.setTimeout(callback, milliseconds),
        cancel: timer => owner.clearTimeout(timer),
      }, () => this.captureIndexingActivity(), this.manifest.version,
      typeof __KPLEX_BUILD_ID__ === "string" ? __KPLEX_BUILD_ID__ : "source-archive",
      () => this.index?.getSnapshotPersistenceDiagnostics());
      this.indexingHistory = history;
      this.startupDiagnostics.observeActivityBoundary(boundary => {
        if (boundary === "settled") history.settled();
        else if (boundary === "failure") history.failed();
        else history.changed();
      });
      this.registerDomEvent(owner.document, "visibilitychange", () => {
        if (owner.document.visibilityState === "hidden") history.background();
      });
      history.start();
    } catch {
      this.indexingHistory?.close();this.indexingHistory = null;
      this.startupDiagnostics.observeActivityBoundary(null);
      // Optional diagnostics never affect source/index initialization.
    }
  }
  /** Passive scalar-only evidence for this plugin lifetime, never a source or publication owner. */
  readonly supportEvents = new SessionEventRecorder(/** Use the existing host monotonic clock without a timer. */ () => window.performance.now());
  private lastSupportIndexPhase: string | null = null;
  private indexingHistory: IndexingHistory | null = null;

  /** The optional path policy owns cache admission independently of semantic presentation settings. */
  private pathPolicySignature(paths: readonly string[], obsidian: readonly RegExp[] = []): string {
    if (obsidian.length) return JSON.stringify({paths, obsidian: obsidian.map(pattern => pattern.toString())});
    return paths.length ? JSON.stringify(paths) : "";
  }

  /** Capture the native matcher and its cache identity together. Opting out reads no host rules. */
  private captureIndexPathPolicy(paths: readonly string[] = this.settings.neverIndexPaths) {
    const obsidian = this.settings.skipObsidianExcludedFiles ? obsidianExcludedFilePatterns(this.app) : [];
    return {paths, obsidian, signature: this.pathPolicySignature(paths, obsidian)};
  }

  /** Cache metadata keeps an opaque policy fingerprint rather than the authored path list. */
  private async cachePathPolicy(signature: string): Promise<string> {
    if (!signature) return "";
    const bytes = await window.crypto.subtle.digest("SHA-256", new TextEncoder().encode(signature));
    return "paths-v1:" + Array.from(new Uint8Array(bytes), byte => byte.toString(16).padStart(2, "0")).join("");
  }

  private createVaultIndex(): GraphIndex {
    return new GraphIndex(this, this.app, true, this.startupIndexPolicy.mode,
      /** Keep startup/cache hydration at its original rate; focus only paces settled-session work. */
      () => !this.initialIndexComplete || this.isKplexIndexingForeground() || this.publishModal?.indexPreparationFocused() === true,
      /** A coherent initial graph can use full background effort without waiting for focus.
       * This exception concerns only the required save and never changes the native focus hint. */
      startup => !this.unloading && (startup && this.settings.backgroundIndexingEffort === 100
        || this.isKplexIndexingForeground(startup)));
  }

  private rebindIndexViews(): void {
    for (const leaf of this.app.workspace.getLeavesOfType(KPLEX_VIEW_TYPE).concat(this.app.workspace.getLeavesOfType(KPLEX_SIDEPANEL_VIEW_TYPE))) {
      if (leaf.view instanceof KplexView || leaf.view instanceof KplexSidepanelView) leaf.view.rebindIndex();
    }
  }

  /** Fence the prior runtime synchronously, then activate replacement storage through normal admission. */
  private async replaceIndexPathPolicy(paths: readonly string[], save: boolean, force = false): Promise<void> {
    if (this.unloading) return;
    const policy = this.captureIndexPathPolicy(paths);
    if (!force && !this.pathPolicyChanging && policy.signature === this.indexPathSignature) {
      if (save) await this.saveSettings(false, false);
      return;
    }
    installIndexPathPolicy(this.app, policy.paths, policy.obsidian);
    // A settings-sync delivery can replace the rules while the old owner is still retiring.
    // The existing transition will persist the newest fingerprint before admitting a new owner.
    if (this.pathPolicyChanging) {
      if (save) await this.saveSettings(false, false);
      return;
    }
    this.pathPolicyChanging = true;
    this.retireVaultEditing();
    const previous = this.index;
    this.initialIndexSourceRelease?.();
    this.initialIndexSourceRelease = null;
    if (this.rebuildTimer !== null) window.clearTimeout(this.rebuildTimer);
    this.rebuildTimer = null;
    const pending = [this.indexPreparationTask, this.initialIndexTask, this.rebuildTask, this.initialSourceRecoveryTask]
      .filter(task => task !== null);
    const retirement = previous.retireIndexPathPolicy();
    this.rebindIndexViews();
    try {
      const [retired] = await Promise.all([retirement, save ? this.saveSettings(false, false) : Promise.resolve()]);
      if (!retired) throw new Error("Index path policy cache retirement failed");
      await Promise.allSettled(pending);
      if (this.unloading) return;
      this.indexPreparationTask = this.initialIndexTask = this.rebuildTask = this.initialSourceRecoveryTask = null;
      this.snapshotRestoreTask = null;
      this.initialIndexComplete = this.indexPreparationAdmitted = this.indexSearchPrimed = this.initialSourceIndexIncomplete = false;
      this.initialIndexDeferred = null;
      this.initialIndexRepairRecovery = undefined;
      this.initialSourceRecovery = null;
      this.cachedMarkdownFileCount = null;
      this.indexDirty = true;
      this.indexDirtyRevision++;
      this.indexBacklogReasons.clear();
      this.dirtyMarkdownPaths.clear();
      const replacement = this.index = this.createVaultIndex();
      let latest: ReturnType<KplexPlugin["captureIndexPathPolicy"]>;
      do {
        latest = this.captureIndexPathPolicy();
        installIndexPathPolicy(this.app, latest.paths, latest.obsidian);
        await replacement.writeIndexPathPolicy(await this.cachePathPolicy(latest.signature));
        if (this.unloading) return;
      } while (latest.signature !== this.captureIndexPathPolicy().signature);
      this.indexPathSignature = latest.signature;
      this.pathPolicyChanging = false;
      this.prepareIndexIfRequested(true);
      this.rebindIndexViews();
    } catch (error) {
      // Keep the retired owner unavailable. A failed deletion must never reopen unverified storage.
      this.index.destroy();
      if (!this.unloading) new Notice(this.translator("vaultPolicy.pathChangeFailed"));
      console.error("K-Plex path policy transition failed", error);
    }
  }

  /** Apply only explicit submission of a complete path-list draft. */
  async setNeverIndexPaths(paths: string[]): Promise<void> {
    if (this.pathPolicyChanging) return;
    this.settings.neverIndexPaths = paths;
    await this.replaceIndexPathPolicy(paths, true);
  }

  /** Use the same cache transition as a manual exclusion change. */
  async setSkipObsidianExcludedFiles(skip: boolean): Promise<void> {
    if (this.unloading || this.settings.skipObsidianExcludedFiles === skip) return;
    this.settings.skipObsidianExcludedFiles = skip;
    await this.replaceIndexPathPolicy(this.settings.neverIndexPaths, true);
  }

  /** Register host resources; optional startup diagnostics observe this exact production path. */
  async onload(): Promise<void> {
    this.supportEvents.record("plugin-start");
    this.startupDiagnostics.begin((window as Window & { kplexStartupDiagnosticsEnabled?: boolean }).kplexStartupDiagnosticsEnabled === true);
    this.startIndexingHistory();
    this.translator = createObsidianTranslator();
    this.nodeLinkClipboard = new NodeLinkClipboard(this.app, /** Feedback belongs to this plugin's active catalog. */ key => {new Notice(this.translator(key));});
    this.registerEvent(this.app.workspace.on("editor-paste", /** The native receiver supplies destination context, including embedded and popout editors. */ (event, editor, info) => this.nodeLinkClipboard?.paste(event, editor, info)));
    this.registerObsidianProtocolHandler("kplex", params => this.openNodeDeepLink(params).catch(error => {
      console.error("K-Plex deep link failed", error);
      if (!this.unloading) new Notice(this.translator("copyLink.deepLinkUnavailable"));
    }));
    this.registerView(KPLEX_VIEW_TYPE, (leaf: WorkspaceLeaf) => new KplexView(leaf, this));
    this.registerView(KPLEX_SIDEPANEL_VIEW_TYPE, (leaf: WorkspaceLeaf) => new KplexSidepanelView(leaf, this));
    this.registerView(KPLEX_YOUTUBE_VIEW_TYPE, /** Use a view-owned guest and the existing explicit web browser route. */ leaf =>
      new KplexYouTubePlayerView(leaf, this.translator, (url, document) => this.openUrlInBrowser(url, document)));
    this.addRibbonIcon("brain-circuit", this.translator("ribbon.open"), () => void this.activateView());
    this.installPreRestoreChangeFence();
    this.register(/** External settings may acquire this main-window clock while startup migration is still pending. */ () => this.stopPeriodicPinTimer());
    installNativeStartupGate(this, this.app.workspace, /** Loading shells restore before the owned native CSS/workspace admission task. */ () => {
      if (this.unloading) return;
      this.initializationTask = this.initializePlugin().then(
        /** Native services and the truthful configuration API now exist; graph readiness remains independent. */ () => this.finishInitialization(!this.unloading),
        /** Background failure has one notice/cleanup owner and never escapes as an unhandled rejection. */ error => {
          console.error("K-Plex initialization failed", error);
          this.finishInitialization(false);
          try {if (!this.unloading) new Notice(this.translator("actions.failed"));} catch (noticeError) {console.error("K-Plex initialization notice failed", noticeError);}
          this.unloading = true;
          try {this.unload();} catch (cleanupError) {console.error("K-Plex failed initialization cleanup failed", cleanupError);}
        },
      );
    }, /** Native CSS rejection remains the host's error channel; pending callers still settle without a duplicate Notice. */ () => this.finishInitialization(false));
  }

  /** Persisted settings/services start in the owned post-CSS/workspace task; graph admission remains separately owned. */
  private async initializePlugin(): Promise<void> {
    const ownData: unknown = await this.loadData();
    if (this.unloading) return;
    const hasOwnData = ownData !== null && ownData !== undefined;
    const ownRecord = ownData && typeof ownData === "object" ? ownData as Record<string, unknown> : null;
    // A persisted record is an existing installation even when newer fields/old flags are absent.
    const alreadyKplex = hasOwnData;
    this.settings = migrateAndMergeSettings(ownData);
    this.localVideoThumbnails = new LocalVideoThumbnails(this.app.vault,
      /** Provider admission always reads live settings, even during presentation. */ () => this.settings.generateLocalVideoThumbnails === true);
    this.localVideoThumbnails.syncPreference();
    this.startupIndexPolicy = startupIndexPolicy(this.settings, readObsidianPresentationEnvironment().device);
    const actionMigration = migrateActionPreferences(ownData, readObsidianPresentationEnvironment().keyConvention);
    this.settings.actionPreferences = actionMigration.preferences;
    this.actionPreferenceUnsupportedVersion = actionMigration.unsupportedVersion;
    this.actionPreferenceMigrationSkipped = actionMigration.skippedDefaults;
    this.actionPreferenceMigrationIssueCount = actionMigration.issues.length;
    this.savedSettingsPolicy = captureSettingsPolicy(this.settings);
    this.initializeSettingsReconciliation(ownData);
    const initializedChanged = alreadyKplex && !ownRecord?.kplexInitialized;
    if (initializedChanged) {
      this.settings.kplexInitialized = true;
    }
    if (hasOwnData && (initializedChanged || actionMigration.migrated || Object.prototype.hasOwnProperty.call(ownRecord, "noteTypeStyles")
      || (ownRecord?.appearanceThemes as {version?: unknown} | undefined)?.version === 1 && this.settings.appearanceThemes?.version === 2)) {
      try {await this.persistSettingsSnapshot(true);} catch {if (!this.unloading) this.reportExternalSettingsFailure();}
    }

    if (this.unloading) return;
    this.startupDiagnostics.mark("settings-loaded");
    const initialPolicy = this.captureIndexPathPolicy();
    this.indexPathSignature = initialPolicy.signature;
    installIndexPathPolicy(this.app, initialPolicy.paths, initialPolicy.obsidian);
    this.pathPolicyChanging = true;
    const current = this.index = this.createVaultIndex();
    this.registerEvent(watchObsidianExcludedFiles(this.app, () => {
      if (this.settings.skipObsidianExcludedFiles) void this.replaceIndexPathPolicy(this.settings.neverIndexPaths, false);
    }));
    // An empty policy also needs the marker check if a prior session populated a filtered cache.
    const [signature, cached] = await Promise.all([this.cachePathPolicy(initialPolicy.signature), current.readIndexPathPolicy()]);
    if (this.unloading) return;
    if ((cached ?? "") !== signature || initialPolicy.signature !== this.captureIndexPathPolicy().signature) {
      if (!await current.retireIndexPathPolicy()) throw new Error("Index path policy cache retirement failed");
      if (this.unloading) return;
      this.index = this.createVaultIndex();
      let latest: ReturnType<KplexPlugin["captureIndexPathPolicy"]>;
      do {
        latest = this.captureIndexPathPolicy();
        installIndexPathPolicy(this.app, latest.paths, latest.obsidian);
        await this.index.writeIndexPathPolicy(await this.cachePathPolicy(latest.signature));
        if (this.unloading) return;
      } while (latest.signature !== this.captureIndexPathPolicy().signature);
      this.indexPathSignature = latest.signature;
    }
    this.pathPolicyChanging = false;
    if (this.unloading) return;
    // Observe completed ownership and visibility changes through their existing subscriptions.
    // Fold routing and native leaf management must stay independent of the graph.
    const wakeStartupSave = (): void => this.index.refreshStartupCacheFocus();
    this.register(this.subscribeSidecar(wakeStartupSave));
    this.register(this.subscribeKplexVisibility(wakeStartupSave));
    // Replay only genuine early body/destructive events through the existing deferred source owner.
    // Metadata-cache inventory waves and startup create notifications never become body-dirty work.
    for (const [file, oldPath] of this.initializationSourceChanges) if (canIndexPath(this.app, file.path)) this.index.observeDeferredHostChange(file, true, oldPath);
    this.initializationSourceChanges.clear();
    this.publicApiOwner=createPublicApi(this,()=>!this.unloading,()=>this.getIndexDiagnosticsStatus());
    this.publicCanvases=this.publicApiOwner.canvases;this.api=this.publicApiOwner.api;
    this.disposePublicApiWindows=publishPublicApiWindows(this.app.workspace,this.api,
      /** Obsidian also owns listener cleanup if initialization fails later. */ event=>this.registerEvent(event));
    this.installPreRestoreChangeFence();
    this.index.primeSavedNavigation([this.settings.lastActivePath, ...savedNodeHistory(this.settings.navigationHistory).slice(-14), ...fixedPinPaths(this.settings.pinnedNodes)]);
    this.registerSavedPathListeners();
    this.registerEvent(this.app.vault.on("rename", (item, oldPath) => {
      const rules = this.settings.neverIndexPaths;
      if (moveChangesIndexPathPolicy(this.app, item, oldPath, rules)) {
        void this.replaceIndexPathPolicy(rules, false, true);
      }
    }));
    // URL acquisition is independent of MetadataCache, local graph preparation and full Eager inventory.
    this.registerEvent(this.app.vault.on("modify", /** Capture native saves before metadata catches up and retire exact URL facts and cached frames. */
      file => { if (!this.pathPolicyChanging && canIndexPath(this.app, file.path) && file instanceof TFile) {
        if (file.extension === "md") {
          this.index.observeSnapshotMarkdownEdit(file);
          void this.index.refreshUrlOwner(file.path);
        }
        else this.localVideoThumbnails?.invalidate(file);
      } }));
    this.registerEvent(this.app.vault.on("create", /** Initial vault enumeration is validated by normal restart inventory; post-layout creates retire URL owners. */
      file => { if (this.layoutReady && file instanceof TFile && file.extension === "md") void this.index.refreshUrlOwner(file.path); }));
    this.registerEvent(this.app.vault.on("delete", /** Deleted owners cannot retain URL reference counts or publish frames into replacements. */
      file => { if (file instanceof TFile) {
        if (file.extension === "md") void this.index.refreshUrlOwner(file.path);
        else this.localVideoThumbnails?.invalidate(file);
      } }));
    this.registerEvent(this.app.vault.on("rename", /** Retire the old URL and frame coordinates before the renamed owner publishes. */
      (file, oldPath) => { if (file instanceof TFile) {
        this.localVideoThumbnails?.invalidate(file);
        if (oldPath.toLowerCase().endsWith(".md")) void this.index.refreshUrlOwner(oldPath);
        if (file.extension === "md") void this.index.refreshUrlOwner(file.path);
      } }));

    this.registerHoverLinkSource(KPLEX_VIEW_TYPE, { display: "K-Plex", defaultMod: false });
    // Every surface emits the canonical primary source. Keep native view IDs independent of
    // Page Preview preferences so the same user choice also applies to Sidecar and popouts.
    this.registerEvent(this.app.workspace.on("layout-change", /** Reveals re-resolve the current local period. */ () => this.refreshPeriodicPins()));
    this.registerDomEvent(window, "focus", /** Suspended timers cannot leave the next foreground display stale. */ () => this.refreshPeriodicPins());
    this.registerDomEvent(window, "focus", /** Resume retained background work and cache saves without polling. */ () => this.refreshIndexActivity());
    this.registerDomEvent(window, "blur", /** External applications reduce settled-session indexing effort. */ () => this.refreshIndexActivity());
    this.registerDomEvent(this.app.workspace.containerEl.ownerDocument, "visibilitychange", /** Resume changes presentation only. */ () => this.refreshPeriodicPins());
    this.refreshPeriodicPins();
    this.settingsTab = new KplexSettingTab(this.app, this);
    this.registerEditorSuggest(new OntologySuggester(this));

    this.initializeActions();

    this.registerEvent(this.app.workspace.on("active-leaf-change", (leaf) => {
      this.refreshIndexActivity();
      // A requested Presentation/other tab in a folded group must become visible without
      // redirecting native activation to the Plex or its managed document.
      if (leaf) for (const [host, session] of this.collapsedPlexHosts) {
        if (this.leafGroupElement(leaf) === session.hostGroup) this.restoreCollapsedPlex(host);
      }
      if (this.reconcilePlexFolds()) this.app.workspace.requestSaveLayout();
      // Capture every actual leaf activation in sequence. Do not decide here whether the leaf is a
      // file/Web Viewer: active-leaf-change can arrive before a newly activated view is fully
      // materialized. Resolution walks this history backward and inspects each leaf's current view.
      this.rememberLeafActivation(leaf);
      this.validateLinkedDocumentLeaf();
      this.notifySidecar(); // The selected neighboring tab can change while no Sidecar is owned.
      this.onKplexVisibilityMayHaveChanged();
    }));
    this.registerEvent(this.app.workspace.on("file-open", /** Native replacement may retire a fold; ordinary file/representation changes preserve it. */ () => {
      if (this.reconcilePlexFolds()) this.app.workspace.requestSaveLayout();
      this.notifySidecar();
    }));
    this.registerEvent(this.app.workspace.on("layout-change", () => {
      let changed = this.reconcilePlexFolds();
      for (const [host, sidecar] of [...this.sidecarLeaves.entries()]) {
        const session = this.documentSession(host);
        const hostAttached = this.leafIsAttached(host);
        const sidecarAttached = this.leafIsAttached(sidecar);
        if (!hostAttached || !sidecarAttached) {
          this.restoreCollapsedPlex(host);
          this.deleteSidecarOwner(host);
          if (session?.linkedDocumentLeaf === sidecar) {
            session.linkedDocumentLeaf = null;
            session.preferences.documentSyncMode = "off";
          }
          // A closing K-Plex view is not the same action as closing its sidecar. Keep the persisted
          // restore intent when only the host disappears, but clear it when the user closes the
          // managed companion leaf itself.
          if (hostAttached && !sidecarAttached && session) {
            session.preferences.sidecarOpen = false;
            session.persist();
          }
          changed = true;
          continue;
        }

        // A managed companion that the user drags away becomes an ordinary document tab. Release
        // ownership and synchronization, but never move or close that user-positioned tab.
        if (!this.collapsedPlexHosts.has(host) && this.adjacentPosition(host, sidecar) === null) {
          // createLeafBySplit/openFile can emit layout-change before the replacement split has a
          // settled DOMRect. During an explicit move, ownership is authoritative until the move
          // completes; otherwise a transient zero-width rect would make K-Plex orphan its own new
          // companion before Obsidian finishes laying it out.
          // Another owner's fold can hide this same native group. The existing topology validator
          // still proves its live pair; zero geometry alone must not release that association.
          if (this.sidecarMovingHosts.has(host) || this.startupInitializing || this.readPlexFoldCandidate(host)) continue;
          this.deleteSidecarOwner(host);
          if (session?.linkedDocumentLeaf === sidecar) {
            session.linkedDocumentLeaf = null;
            session.preferences.documentSyncMode = "off";
          }
          if (session) {session.lastDocumentLeaf = sidecar;session.preferences.sidecarOpen = false;session.persist();}
          changed = true;
        }
      }
      this.validateLinkedDocumentLeaf();
      if (changed) this.app.workspace.requestSaveLayout();
      // Refresh explicit attachment offers as well as owned controls when native splits change.
      // Geometry alone never promotes an ordinary adjacent tab to managed ownership.
      this.notifySidecar();
      this.onKplexVisibilityMayHaveChanged();
    }));

    if (this.settings.indexUpdateInterval > 0) {
      const interval = Math.max(5000, this.settings.indexUpdateInterval);
      this.registerInterval(window.setInterval(() => {
        // Event-driven dirty tracking is authoritative. The legacy interval may flush a pending
        // backlog with visible or opted-in Eager demand, but must never make a clean index dirty merely
        // because a minute passed.
        if (this.hasIndexMaintenanceDemand() && this.indexDirty) void this.rebuildIndex(false, false, "interval");
      }, interval));
    }


    this.app.workspace.onLayoutReady(() => {
      this.scheduleSettingsTabRegistration();
      void (async () => {
        if (!await this.whenInitialized() || this.unloading) return;
        this.installPreRestoreChangeFence();
        // The native tree may have settled since plugin load. Saved navigation must not await
        // appearance persistence, the vault-wide search catalog or semantic cache restoration.
        this.index.primeSavedNavigation([this.settings.lastActivePath, ...savedNodeHistory(this.settings.navigationHistory).slice(-14), ...fixedPinPaths(this.settings.pinnedNodes)]);
        const legacySettings = !alreadyKplex && !this.externalSettingsReceived ? this.runningKplexSettings() : null;
        // First-use migration follows the actual loaded-data/import state. Never persist pristine
        // factory presets before a running ExcaliBrain appearance has had its existing import path.
        try {await this.updateStyleSettings(/** Initialization captures effective migrated appearance without editing it. */ () => {}, this.captureAppearanceOwner(), {
          initializeThemes: {existing: hasOwnData || legacySettings !== null, adoptNativeBase: true, notifyMigration: hasOwnData},
          ...(legacySettings === null ? {} : {legacyImport: legacySettings}),
        });} catch (error) {if (!this.externalSettingsReceived) throw error;}
        if (this.unloading) return;
        if (legacySettings !== null && !this.externalSettingsReceived) new Notice(this.translator("notice.excaliBrainSettingsImported"), 2600);
        this.layoutReady = true;
        for (const resolve of this.layoutReadyWaiters) resolve();
        this.layoutReadyWaiters.clear();
        this.startupDiagnostics.mark("layout-ready");
        this.registerOntologyContextMenu();
        registerFileMenus(this);
        this.prepareIndexIfRequested();

        // Re-associate a persisted sidecar before normal recent-tab synchronization is allowed to
        // run. This uses only Obsidian's restored workspace geometry/view state; it must not wait
        // for the semantic graph or create a new split.
        for (const restoredHost of this.app.workspace.getLeavesOfType(KPLEX_VIEW_TYPE)) {
            if (this.unloading) return;
            try {
              await this.restorePersistedSidecar(restoredHost);
            } catch (error) {
              console.error("K-Plex sidecar restore failed", error);
            }
        }
        if (this.unloading) return;

        // Keep the startup guard alive for a little longer than the sidecar polling window so
        // trailing file-open/active-leaf events from Obsidian cannot immediately undo the restored
        // relationship. This is intentionally session-only state, never a persisted setting.
        if (this.startupInitializationTimer !== null) window.clearTimeout(this.startupInitializationTimer);
        this.startupInitializationTimer = window.setTimeout(() => {
          this.startupInitializing = false;
          this.startupInitializationTimer = null;
          this.rememberDocumentLeaf(this.app.workspace.getMostRecentLeaf());
          this.notifySidecar();
        }, 3000);

      })().catch(/** Workspace preparation remains separate from service readiness, with one owned failure report. */ error => {
        console.error("K-Plex workspace initialization failed", error);
        if (!this.unloading) new Notice(this.translator("actions.failed"));
      });
    });
  }

  /** Definition building belongs after native readiness and outside its synchronous initiation task. */
  private scheduleSettingsTabRegistration(): void {
    const tab = this.settingsTab;
    if (this.unloading || !tab || this.settingsTabRegistered || this.settingsTabRegistrationTimer !== null) return;
    this.settingsTabRegistrationTimer = window.setTimeout(/** Register the captured live owner once; unload also cancels this main-window task. */ () => {
      this.settingsTabRegistrationTimer = null;
      if (this.unloading || this.settingsTab !== tab || this.settingsTabRegistered) return;
      this.registerSettingsTab();
    }, 0);
  }

  /** Explicit Settings intent may flush the queued task; failure remains retryable and is reported without escaping a timer. */
  private registerSettingsTab(): boolean {
    const tab = this.settingsTab;
    if (this.unloading || !tab) return false;
    if (this.settingsTabRegistered) return true;
    if (this.settingsTabRegistrationTimer !== null) window.clearTimeout(this.settingsTabRegistrationTimer);
    this.settingsTabRegistrationTimer = null;
    try {
      this.addSettingTab(tab);
      if (this.unloading || this.settingsTab !== tab) return false;
      this.settingsTabRegistered = true;
      return true;
    } catch (error) {
      console.error("K-Plex settings registration failed", error);
      if (!this.unloading) new Notice(this.translator("actions.failed"));
      return false;
    }
  }

  /**
   * Order startup graph candidates by the center K-Plex itself is expected to restore first.
   *
   * @returns Deduplicated graph paths suitable for both persisted-snapshot preview and cold-build
   * prioritization. The persisted K-Plex center wins over transient workspace focus during restore.
   */
  private startupGraphSeedPaths(): string[] {
    const paths: string[] = [];
    if (this.settings.lastActivePath) paths.push(this.settings.lastActivePath);
    const active = this.app.workspace.getActiveFile();
    if (active) paths.push(active.path);
    const recentLeaf = this.findRecentDocumentLeaf();
    const recentFile = this.fileForLeaf(recentLeaf);
    if (recentFile) paths.push(recentFile.path);
    // Seed recent graph history too. If the last active node disappeared while Obsidian was
    // closed, the preview can immediately recover the previous valid center instead of waiting
    // for the complete snapshot before discovering a usable fallback.
    paths.push(...savedNodeHistory(this.settings.navigationHistory).slice(-12).reverse());
    paths.push(...fixedPinPaths(this.settings.pinnedNodes));
    return [...new Set(paths.filter(Boolean))];
  }

  /** Keep the requested center through partial startup; only completed indexing proves its absence.
   * After readiness, recover a genuinely missing center through saved history and then the root. */
  resolveNavigationFallbackPath(preferredPath?: string | null, deletedFolder = false): string | null {
    if (preferredPath?.startsWith("folder:") && preferredPath !== "folder:/"
      && (deletedFolder || this.isNavigationFallbackReady()) && !this.index.get(preferredPath)) {
      const nativePath = preferredPath.slice("folder:".length);
      if (nativePath && !this.app.vault.getFolderByPath(nativePath)) {
        let separator = nativePath.lastIndexOf("/");
        while (separator >= 0) {
          const parent = nativePath.slice(0, separator);
          const coordinate = `folder:${parent}`;
          if (this.index.get(coordinate)?.isFolder) return coordinate;
          separator = parent.lastIndexOf("/");
        }
        if (this.index.get("folder:/")?.isFolder) return "folder:/";
      }
    }
    const seen = new Set<string>();
    const candidates: string[] = [];
    const add = (path?: string | null): void => {
      const candidate = path?.trim();
      if (!candidate || seen.has(candidate)) return;
      seen.add(candidate);
      candidates.push(candidate);
    };

    add(preferredPath);
    add(this.settings.lastActivePath);
    for (let index = this.settings.navigationHistory.length - 1; index >= 0; index -= 1) {
      const entry = this.settings.navigationHistory[index];
      add(savedNodePath(entry));
    }

    const preferred = candidates[0];
    if (preferred && !this.isNavigationFallbackReady()) return deletedFileNavigationTarget(this.app, preferred, path => this.index.get(path))?.path
      ?? this.index.get(preferred)?.path ?? null;

    for (const path of candidates) {
      const placeholder = deletedFileNavigationTarget(this.app, path, candidate => this.index.get(candidate));
      if (placeholder) return placeholder.path;
      if (this.index.get(path)) return path;
    }
    return this.index.get("folder:/")?.path ?? null;
  }

  isNavigationFallbackReady(): boolean {
    return this.initialIndexComplete;
  }

  /** Release action publications, surface registrations and host resources before index teardown. */
  onunload(): void {
    this.unloading = true;
    this.publishModal?.close();
    this.publicationPreview.close();
    this.initializationComplete = false;
    this.finishInitialization(false);
    this.indexingHistory?.close();
    this.indexingHistory = null;
    this.startupDiagnostics.observeActivityBoundary(null);
    for (const resolve of this.layoutReadyWaiters) resolve();
    this.layoutReadyWaiters.clear();
    if (this.settingsTabRegistrationTimer !== null) window.clearTimeout(this.settingsTabRegistrationTimer);
    this.settingsTabRegistrationTimer = null;
    this.fileCreationAutomation.dispose();
    this.localVideoThumbnails?.dispose();this.localVideoThumbnails = undefined;
    this.nodeLinkClipboard?.dispose();this.nodeLinkClipboard = undefined;
    for (const [timer, resolve] of this.createdEditorWaits) {window.clearTimeout(timer); resolve();}
    this.createdEditorWaits.clear();
    this.disposePublicApiWindows?.();this.disposePublicApiWindows=null;
    this.publicApiOwner?.dispose();this.publicApiOwner=null;
    this.initialSourceRecovery = null;
    this.initialIndexSourceRelease?.();
    this.initialIndexRepairRecovery = undefined;
    this.initialIndexDeferred = null;
    this.savedSettingsRefresh?.close();
    this.settingsReconciliation?.dispose();
    this.settingsTab?.disposeOntologySettings();
    this.externalSettingsRefresh++;
    for (const [timer, resolve] of this.externalSettingsRetryTimers) {window.clearTimeout(timer); resolve();}
    this.externalSettingsRetryTimers.clear();
    this.structuralDrops?.dispose();
    this.structuralDrops = null;
    this.tagRenames?.dispose();
    this.canvasPropertyAssignments?.dispose();this.canvasPropertyAssignments = null;
    this.settingsTab?.disposeActionSettings();
    this.settingsTab = null;
    for (const dialog of this.actionDialogs.keys()) dialog.close();
    this.actionDialogs.clear();
    this.actionPublisher?.dispose();
    this.actionPublisher = null;
    this.actionManager?.dispose();
    this.actionPreferenceListeners.clear();
    this.actionSurfaceHosts.clear();
    this.actionEditors.clear();
    for (const cancel of this.relationshipWriteCancels) cancel();
    this.relationshipWriteCancels.clear();
    this.startupDiagnostics.dispose();
    this.supportEvents.dispose();
    this.dismissKplexMenu();
    if (this.rebuildTimer !== null) window.clearTimeout(this.rebuildTimer);
    if (this.startupInitializationTimer !== null) window.clearTimeout(this.startupInitializationTimer);
    for (const element of [...this.linkedLeafHighlightTimers.keys()]) this.clearLinkedLeafHighlight(element);
    for (const host of [...this.collapsedPlexHosts.keys()]) this.restoreCollapsedPlex(host);
    // A managed sidecar is still an ordinary Obsidian content tab. Plugin unload/disable must not
    // close the user's note; simply release K-Plex ownership and leave workspace leaves intact.
    this.sidecarLeaves.clear();
    this.nodeFlairListeners.clear();
    this.linkedNodeFeedback.clear();
    this.indexStatusListeners.clear();
    this.kplexVisibilityListeners.clear();
    this.visibleKplexLeaves.clear();
    this.graphLensListeners.clear();
    this.appearanceThemeListeners.clear();
    if (this.visibleMetadataTimer !== null) window.clearTimeout(this.visibleMetadataTimer);
    this.visibleMetadataPaths.clear();
    this.index?.destroy();
  }

  private pruneManagedMetadataWrites(now = Date.now()): void {
    for (const [path, until] of this.managedMetadataWrites) {
      if (until > now) continue;
      this.managedMetadataWrites.delete(path);
    }
    for (const [path, until] of this.managedCreatedPaths) {
      if (until > now) continue;
      this.managedCreatedPaths.delete(path);
    }
    for (const [path, suppression] of this.renameMetadataSuppressions) {
      if (suppression.until > now) continue;
      this.renameMetadataSuppressions.delete(path);
    }
  }

  isManagedCreatedFile(file: TFile): boolean {
    return this.managedCreatedFiles.has(file);
  }

  private rememberManagedCreatedFile(file: TFile): TFile {
    this.managedCreatedFiles.add(file);
    this.managedCreatedPaths.set(file.path, Date.now() + MANAGED_CREATED_PATH_TTL_MS);
    if (this.rebuildTask) {
      if (file.extension !== "md") this.scheduleRebuild("kplex:create-during-rebuild");
      else if (this.app.vault.getFileByPath(file.path) === file) {
        // The managed create suppresses Vault's ordinary create handler. Queue its exact source
        // here so a writer that started earlier can catch up without scanning the whole vault.
        this.preRestoreInventoryCreatePaths?.delete(file.path);
        this.dirtyMarkdownPaths.add(file.path);
        this.scheduleRebuild("vault:create-markdown");
      }
    }
    return file;
  }

  private pruneMissingDirtyMarkdownPaths(): void {
    const vault = this.app?.vault;
    if (!vault) return;
    for (const path of [...this.dirtyMarkdownPaths]) {
      if (vault.getFileByPath(path)) continue;
      this.dirtyMarkdownPaths.delete(path);
    }
  }

  private settlePatchOnlyBacklogIfIdle(): void {
    this.pruneMissingDirtyMarkdownPaths();
    if (this.dirtyMarkdownPaths.size > 0) return;
    const patchOnly = [...this.indexBacklogReasons].every((reason) =>
      reason === "metadata:changed" || reason === "vault:create-markdown" ||
      reason === "coalesced-backlog" || reason === "interval",
    );
    if (!patchOnly) return;
    this.indexDirty = false;
    this.indexBacklogReasons.clear();
    if (this.rebuildTimer !== null) {
      window.clearTimeout(this.rebuildTimer);
      this.rebuildTimer = null;
    }
    this.notifyIndexStatus();
  }

  /** Discard startup events already covered by the captured physical inventory. */
  private classifyPreRestoreChanges(snapshotFresh: boolean): void {
    const inventoryRevision = this.index.getRestoreInventorySourceRevision();
    this.preRestoreInventoryCreatePaths = null;
    const uncoveredCreates = new Set<string>();
    const uncoveredCreateReasons = new Set<string>();
    const observedCreateReasons = new Set<string>();
    for (const [path, token] of this.preRestoreCreatedItems) {
      observedCreateReasons.add(token.reason);
      const current = token.item instanceof TFile
        ? this.app.vault.getFileByPath(path) === token.item
          && token.item.stat.mtime === token.mtime && token.item.stat.ctime === token.ctime && token.item.stat.size === token.size
        : this.app.vault.getFolderByPath(path) === token.item;
      if (!snapshotFresh && inventoryRevision !== null && token.revision <= inventoryRevision && token.item.path === path && current
        && token.item instanceof TFile && token.item.extension === "md" && !this.preRestoreActualMarkdownChanges.has(path)) {
        // Fresh classification already drops these creates. Retain the set only for a
        // stale snapshot whose source-fenced repair can later discharge discovery work.
        (this.preRestoreInventoryCreatePaths ??= new Set()).add(path);
      }
      // Matching physical signatures alone cannot prove a replaced native identity. This only
      // retires an unchanged create seen before capture; full hydration keeps its own final fences.
      if (!snapshotFresh || inventoryRevision === null || token.revision > inventoryRevision
        || token.item.path !== path || !current) {
        uncoveredCreates.add(path);
        uncoveredCreateReasons.add(token.reason);
      }
    }
    this.preRestoreUncoveredChanges = false;
    for (const [reason, revision] of this.preRestoreReasons) {
      const createReason = reason === "vault:create" || reason === "vault:create-markdown";
      const uncoveredCreate = createReason && (!observedCreateReasons.has(reason)
        || uncoveredCreateReasons.has(reason));
      if (this.preRestoreDormantReasons.has(reason) || inventoryRevision === null || revision > inventoryRevision || uncoveredCreate) {
        this.indexBacklogReasons.add(reason);
        if (reason === "vault:create") this.pendingCreateRevision = revision;
        this.preRestoreUncoveredChanges = true;
      }
    }
    for (const [path, revision] of this.preRestoreMarkdownPaths) {
      if (this.preRestoreDormantMarkdownPaths.has(path) || inventoryRevision === null
        || revision > inventoryRevision || uncoveredCreates.has(path)) {
        this.dirtyMarkdownPaths.add(path);
        this.preRestoreUncoveredChanges = true;
      }
    }
    this.preRestoreDormantReasons.clear();
    this.preRestoreDormantMarkdownPaths.clear();
    this.preRestoreHadDormantEvent = false;
    this.preRestoreCreatedItems.clear();
    this.preRestoreReasons.clear();
    this.preRestoreMarkdownPaths.clear();
    this.indexDirty = !snapshotFresh || this.preRestoreUncoveredChanges || this.indexBacklogReasons.size > 0;
  }

  /** Capture changes during snapshot inspection before normal event-driven work is registered.
   * Obsidian also emits create for existing files before layout readiness. Those observations
   * remain physical inventory inputs, not body edits; normal restart validation still owns proof.
   * Real modifies/deletes/renames and post-layout creates retain their ordinary invalidation. */
  private installPreRestoreChangeFence(): void {
    if (this.preRestoreListenerCleanup) return;
    /** Record one source epoch and coalesce native create proof separately from dormant semantic invalidation. */
    const mark = (reason: string, file?: TFile, createdItem?: TFile | TFolder): void => {
      this.indexDirtyRevision += 1;
      this.preRestoreHadDormantEvent ||= !this.indexPreparationAdmitted;
      this.preRestoreReasons.set(reason, this.indexDirtyRevision);
      if (file?.extension === "md") this.preRestoreMarkdownPaths.set(file.path, this.indexDirtyRevision);
      if (file?.extension === "md" && !createdItem) this.preRestoreActualMarkdownChanges.add(file.path);
      if (createdItem) {
        // Keep the first native proof: another delivered create for a replacement object must
        // not erase observed identity drift. Latest reason/path revisions still fence late events.
        if (!this.preRestoreCreatedItems.has(createdItem.path)) this.preRestoreCreatedItems.set(createdItem.path, {
          item: createdItem, reason, revision: this.indexDirtyRevision,
          mtime: createdItem instanceof TFile ? createdItem.stat.mtime : null,
          ctime: createdItem instanceof TFile ? createdItem.stat.ctime : null,
          size: createdItem instanceof TFile ? createdItem.stat.size : null,
        });
      } else if (this.preRestoreHadDormantEvent) {
        // Admission can yield before inventory capture. Preserve the old dormant lifetime's
        // protection for later same-stat edits, without retaining unrelated covered creates.
        this.preRestoreDormantReasons.add(reason);
        if (file?.extension === "md") this.preRestoreDormantMarkdownPaths.add(file.path);
      }
    };
    /** Native destructive events retire old path observations without transferring create proof. */
    const retirePathObservations = (path: string, descendants: boolean): void => {
      /** Match the exact native path, including descendants only for a folder operation. */
      const matches = (candidate: string): boolean => candidate === path || descendants && candidate.startsWith(path + "/");
      for (const candidate of this.preRestoreMarkdownPaths.keys()) if (matches(candidate)) {
        this.preRestoreMarkdownPaths.delete(candidate);
        this.preRestoreDormantMarkdownPaths.delete(candidate);
      }
      for (const candidate of this.preRestoreCreatedItems.keys()) if (matches(candidate)) this.preRestoreCreatedItems.delete(candidate);
    };
    const created = this.app.vault.on("create", /** Capture an unchanged native create for later inventory coverage without granting semantic authority. */ (item) => {
      this.index?.invalidateHostStructure();
      mark(item instanceof TFile && item.extension === "md" ? "vault:create-markdown" : "vault:create",
        item instanceof TFile ? item : undefined, item instanceof TFile || item instanceof TFolder ? item : undefined);
      if (!this.indexPreparationAdmitted) {
        if (this.layoutReady) this.index?.observeDeferredHostChange(item);
        return;
      }
      if (item instanceof TFile) this.index.updateHostFileAvailability(item.path, item);
      else if (item instanceof TFolder) void this.index.updateHostFolderAvailability(item.path, item);
    });
    const deleted = this.app.vault.on("delete", /** Retain destructive invalidation and retire dormant path proof before ordinary native availability updates. */ (item) => {
      if (!this.index && item instanceof TFile && !this.initializationSourceChanges.has(item)) this.initializationSourceChanges.set(item, undefined);
      this.index?.invalidateHostStructure();
      mark("vault:delete", item instanceof TFile ? item : undefined);
      if (!this.indexPreparationAdmitted) {
        retirePathObservations(item.path, item instanceof TFolder);
        this.index?.observeDeferredHostChange(item); return;
      }
      if (item instanceof TFile) this.index.updateHostFileAvailability(item.path);
      else if (item instanceof TFolder) void this.index.updateHostFolderAvailability(item.path);
    });
    const renamed = this.app.vault.on("rename", /** Keep rename reconciliation and remove old dormant coordinates without transferring create coverage. */ (item, oldPath) => {
      if (this.pathPolicyChanging || !canIndexPath(this.app, item.path)) return;
      if (!this.index && item instanceof TFile && this.initializationSourceChanges.get(item) === undefined) this.initializationSourceChanges.set(item, oldPath);
      this.index?.invalidateHostStructure();
      mark("vault:rename", item instanceof TFile ? item : undefined);
      if (!this.indexPreparationAdmitted) {
        retirePathObservations(oldPath, item instanceof TFolder);
        this.index?.observeDeferredHostChange(item, true, oldPath); return;
      }
      if (item instanceof TFile) this.index.updateHostFileAvailability(oldPath, item);
      else if (item instanceof TFolder) void this.index.updateHostFolderAvailability(oldPath, item);
    });
    const resolved = this.app.metadataCache.on("resolve", (file) => {
      if (this.indexPreparationAdmitted && this.app.vault.getFileByPath(file.path) === file) {
        this.index.refreshVisibleHostMetadataPreviews(file.path);
        void this.index.refreshVisiblePresentation(file.path);
      }
    });
    const metadata = this.app.metadataCache.on("changed", /** Preserve observed dormant metadata edits even when the later physical snapshot has identical stats. */ (file) => {
      if (this.app.vault.getFileByPath(file.path) !== file) return;
      const previousSourceRevision = this.indexDirtyRevision;
      mark("metadata:changed", file);
      if (!this.indexPreparationAdmitted) {this.index?.observeDeferredHostChange(file, false); return;}
      void this.index.refreshVisiblePresentation(file.path);
      if (this.index.refreshVisibleHostMetadataPreviews(file.path, previousSourceRevision)) this.scheduleVisibleMetadataRefresh(file.path);
    });
    const modified = this.app.vault.on("modify", /** Retain actual Markdown body edits independently of create coverage and physical-stat equality. */ file => {
      if (!(file instanceof TFile) || file.extension !== "md") return;
      if (!this.index && !this.initializationSourceChanges.has(file)) this.initializationSourceChanges.set(file, undefined);
      mark("metadata:changed", file);
      if (!this.indexPreparationAdmitted) this.index?.observeDeferredHostChange(file, true);
    });
    let released = false;
    /** Retire listeners and transient native tokens idempotently on restore handover or plugin unload. */
    const release = (): void => {
      if (released) return;
      released = true;
      this.app.vault.offref(modified);
      this.app.vault.offref(created);
      this.app.vault.offref(deleted);
      this.app.vault.offref(renamed);
      this.app.metadataCache.offref(metadata);
      this.app.metadataCache.offref(resolved);
      this.preRestoreReasons.clear();
      this.preRestoreMarkdownPaths.clear();
      this.preRestoreDormantReasons.clear();
      this.preRestoreDormantMarkdownPaths.clear();
      this.preRestoreHadDormantEvent = false;
      this.preRestoreCreatedItems.clear();
      this.preRestoreActualMarkdownChanges.clear();
      this.initializationSourceChanges.clear();
      this.preRestoreListenerCleanup = null;
    };
    this.preRestoreListenerCleanup = release;
    this.register(release);
  }

  /** Maintain an already-established Markdown progress denominator in O(1); null remains genuinely unknown. */
  private adjustCachedMarkdownFileCount(delta: number): void {
    if (this.cachedMarkdownFileCount !== null) this.cachedMarkdownFileCount += delta;
  }

  /**
   * Keep saved paths attached to their physical files and folders throughout startup and normal work.
   * A complete graph is unnecessary for the native Vault to confirm a path move or deletion.
   */
  private registerSavedPathListeners(): void {
    this.registerEvent(this.app.vault.on("rename", /** Move file/subtree overrides even while index restore is pending. */ (item, oldPath) => {
      const navigationChanged = this.remapNavigationPaths(oldPath, item.path, item instanceof TFolder);
      const next = renameMarkdownZoomModes(this.settings.centralNodeMarkdownZoomModes, oldPath, item.path, item instanceof TFolder);
      if (next === this.settings.centralNodeMarkdownZoomModes && !navigationChanged) return;
      this.settings.centralNodeMarkdownZoomModes = next;
      void this.persistSettingsSnapshot().catch(/** Event saves must not leave an unhandled rejection; a later ordinary save can retry. */ () => {
        console.error("K-Plex could not save renamed path preferences");
      });
    }));
    this.registerEvent(this.app.vault.on("delete", /** An occupied path may be an early notice or a replacement. */ item => {
      if (item.path && item.path !== "/" && !this.app.vault.getAbstractFileByPath(item.path)) {
        this.retireDeletedPaths(item.path, item instanceof TFolder);
      }
    }));
  }

  /** Drop the complete subtree before each mounted canvas selects its own surviving center. */
  private retireDeletedPaths(path: string, folder: boolean): void {
    const started = folder ? performance.now() : 0;
    const navigationChanged = this.removeSavedNavigationPaths(path, folder);
    const lastActive = this.settings.lastActivePath;
    const next = removeMarkdownZoomModes(this.settings.centralNodeMarkdownZoomModes, path, folder);
    const zoomChanged = next !== this.settings.centralNodeMarkdownZoomModes;
    this.settings.centralNodeMarkdownZoomModes = next;
    if (folder) {
      for (const listener of this.folderDeletionListeners) listener(path, started);
      this.index.notifyNativeFolderDeletion();
    } else if (navigationChanged) this.index.notifyPresentation();
    if (zoomChanged || navigationChanged || this.settings.lastActivePath !== lastActive) {
      void this.persistSettingsSnapshot().catch(/** A later ordinary save can retry without logging private paths. */ () => {
        console.error("K-Plex could not save deleted path preferences");
      });
    }
  }

  /** Register post-restore vault/metadata listeners and initialize lazy vault-wide status facts. */
  /** Preserve persisted navigation/history/pins across a known file or folder move. */
  private remapNavigationPaths(oldPath: string, newPath: string, folder = false): boolean {
    const remap = (path: string): string => {
      if (path === oldPath) return newPath;
      if (!folder) return path;
      if (path === `folder:${oldPath}`) return `folder:${newPath}`;
      if (path.startsWith(`${oldPath}/`)) return newPath + path.slice(oldPath.length);
      if (path.startsWith(`folder:${oldPath}/`)) return `folder:${newPath}` + path.slice(`folder:${oldPath}`.length);
      return path;
    };
    for (const host of [...this.app.workspace.getLeavesOfType(KPLEX_VIEW_TYPE), ...this.app.workspace.getLeavesOfType(KPLEX_SIDEPANEL_VIEW_TYPE)]) {
      const session = this.documentSession(host);if (!session) continue;
      session.footprints.remapPaths(remap);
      if (session.centerPath) session.centerPath = remap(session.centerPath);
      session.preferences.sidecarLastFilePath = remap(session.preferences.sidecarLastFilePath);
      session.persist();
    }
    let changed = false;
    for (const key of ["lastActivePath", "sidecarLastFilePath"] as const) {
      const next = remap(this.settings[key]);
      if (next !== this.settings[key]) { this.settings[key] = next; changed = true; }
    }
    const history = this.settings.navigationHistory.map(/** Preserve the destination kind during a native rename. */
      entry => typeof entry === "string" ? remap(entry) : remapSavedNavigationDestination(entry, remap));
    if (history.some((entry, index) => entry !== this.settings.navigationHistory[index])) {
      this.settings.navigationHistory = history.filter(/** Preserve the original saved slot after a rename collision. */ (entry, index) =>
        history.findIndex(other => sameSavedNavigationDestination(entry, other)) === index);
      changed = true;
    }
    const pins = this.settings.pinnedNodes.map(/** Physical rename never rewrites symbolic or future descriptors. */ entry =>
      typeof entry === "string" ? remap(entry) : isSavedCanvasDestination(entry) || isSavedNodeDestination(entry)
        ? remapSavedNavigationDestination(entry, remap) : entry);
    if (pins.some((entry, index) => entry !== this.settings.pinnedNodes[index])) {this.settings.pinnedNodes = [...new Set(pins)];changed = true;}
    if (folder) for (const path of [...this.dirtyMarkdownPaths]) {
      const next = remap(path);
      if (next !== path) { this.dirtyMarkdownPaths.delete(path); this.dirtyMarkdownPaths.add(next); }
    }
    for (const [path, revision] of [...this.preRestoreMarkdownPaths]) {
      const next = remap(path);
      if (next !== path) {this.preRestoreMarkdownPaths.delete(path);this.preRestoreMarkdownPaths.set(next, revision);}
    }
    return changed;
  }

  private registerReactiveIndexListeners(): void {
    if (this.reactiveIndexListenersRegistered) return;
    this.reactiveIndexListenersRegistered = true;
    this.cachedMarkdownFileCount = null;

    this.registerEvent(this.app.vault.on("create",
      /** Publish native file availability independently of startup/build completion, then queue its source patch. */
      (created) => {
        if (this.pathPolicyChanging || !canIndexPath(this.app, created.path)) return;
        // Physical inventory may already be complete while cached-source semantics are still
        // adopting. A proven create must not add vault:create and admit a competing full build.
        const localPhysicalCreate = this.initialIndexComplete || this.index.canApplyLocalPhysicalCreate();
        this.index.invalidateHostStructure(Boolean((created instanceof TFile || created instanceof TFolder)
          && localPhysicalCreate && this.index.hasPhysicalBaseline()));
        this.pruneManagedMetadataWrites();
        if (created instanceof TFile && created.extension === "md") {
          this.deletedMarkdownFiles.delete(created);
          this.adjustCachedMarkdownFileCount(1);
          this.notifyIndexStatus();
        }
        if (created instanceof TFile && (this.managedCreatedPaths.get(created.path) ?? 0) > Date.now()) return;
        if (created instanceof TFile && created.extension === "md") {
          // A new note has one new source. Materialize its file-tree endpoint immediately when an
          // authoritative graph is already available; if startup is still building, reconcile it
          // after that pass instead of restarting the entire vault scan for one created file.
          this.preRestoreInventoryCreatePaths?.delete(created.path);
          this.dirtyMarkdownPaths.add(created.path);
          if (this.initialIndexComplete && !this.rebuildTask && this.hasIndexMaintenanceDemand() && this.index?.hasPhysicalBaseline()) {
            this.index.insertCreatedFile(created);
          } else {
            // Find/navigation may use the exact native file while a graph owner is still awaiting
            // unrelated work. This provisional endpoint grants no relationship or write authority.
            this.index.updateHostFileAvailability(created.path, created);
          }
          this.scheduleRebuild("vault:create-markdown");
          return;
        }
        if (created instanceof TFolder && localPhysicalCreate && this.index?.hasPhysicalBaseline()) {
          // Empty folder creation is a known structural delta. Materialize only its root-to-folder
          // ancestry; subsequent Markdown creates reuse the same folder pages and remain per-file
          // patches instead of leaving a structural `vault:create` reason that forces a full rebuild.
          if (this.initialIndexComplete) this.index.cancelRebuild("folder-create");
          this.index.insertCreatedFolder(created);
          return;
        }
        if (created instanceof TFile && localPhysicalCreate && this.index?.hasPhysicalBaseline()) {
          // Attachments have no Markdown patch to consume a structural backlog. Materialize their
          // known file-tree endpoint locally; source-local resolution maintenance owns inbound links.
          if (this.initialIndexComplete) this.index.cancelRebuild("attachment-create");
          this.index.insertCreatedFile(created);
          return;
        }
        this.scheduleRebuild("vault:create");
      }));
    this.registerEvent(this.app.vault.on("delete",
      /** Remove deleted Markdown sources from both semantic progress and its cached denominator. */
      (deleted) => {
        if (this.pathPolicyChanging || !canIndexPath(this.app, deleted.path)) return;
        if (deleted instanceof TFile || deleted instanceof TFolder) {
          const occupant = this.app.vault.getAbstractFileByPath(deleted.path);
          this.index.observeDeletion?.(deleted, occupant, occupant === deleted && deleted instanceof TFolder
            ? /** The shared deferred check has now proved absence of this exact folder. */ path => this.retireDeletedPaths(path, true)
            : undefined);
          if (occupant) {
            // An early notification cannot prove absence. A stale notification for a replaced path
            // must leave its new owner alone. Only the exact still-present item needs recovery.
            if (occupant === deleted) {
              this.index.invalidateHostStructure();
              this.scheduleRebuild("vault:delete");
            }
            return;
          }
        }
        if (deleted instanceof TFile) this.index.invalidateHostStructure(this.index.canApplyLocalPhysicalCreate());
        if (deleted instanceof TFile && deleted.extension === "md") {
          this.retireReactiveMarkdownFile(deleted);
          // Deleting Markdown changes materialization, not the identity of the graph endpoint. Keep
          // the same GraphPage alive as a ghost so an active central note does not fall back to the
          // vault root. Only declarations owned by the deleted file are removed locally.
          this.index?.dematerializeFile(deleted.path);
          // A metadata event may already have queued an incremental patch for this file. Once the
          // file is gone that patch is meaningless; do not let an empty patch backlog escalate into
          // an authoritative full-vault rebuild a moment after dematerialization.
          this.settlePatchOnlyBacklogIfIdle();
          return;
        }
        if (deleted instanceof TFile) {
          // Attachment deletion has the same endpoint/ghost boundary as Markdown deletion. Keep
          // surviving inbound declarations and remove physical membership without a vault rebuild.
          this.index?.dematerializeFile(deleted.path);
          this.settlePatchOnlyBacklogIfIdle();
          return;
        }
        if (deleted instanceof TFolder && this.index.hasPhysicalBaseline()) {
          // Known native removal owns its local cleanup even while semantic startup or a
          // preceding child-folder delete is still settling.
          if (this.initialIndexComplete) this.index.cancelRebuild("folder-delete");
          void this.index.removeDeletedFolder(deleted, /** Folder-only host notifications retire every captured Markdown input. */
            file => this.retireReactiveMarkdownFile(file)).then(() => {
            this.settlePatchOnlyBacklogIfIdle(); this.notifyIndexStatus();
          }).catch(() => this.scheduleRebuild("vault:delete-folder-failed"));
          return;
        }
        this.index.invalidateHostStructure();
        if (deleted instanceof TFolder) this.index.retireDeletedFolderReads(deleted.path);
        this.scheduleRebuild("vault:delete");
      }));
    this.registerEvent(this.app.vault.on("rename",
      /** Preserve path-owned state and refresh totals when a rename changes Markdown membership. */
      (renamed, oldPath) => {
        if (this.pathPolicyChanging || !canIndexPath(this.app, renamed.path)) return;
        if ((renamed instanceof TFile || renamed instanceof TFolder) && this.index.hasAppliedNativeFolderMove(renamed, oldPath)) return;
        // The existing structural owner must prove and apply this native delta. Unknown, non-leaf
        // and interrupted renames still retire physical coverage there; do not retire it before
        // that owner can inspect the old canonical leaf and exact observed naming receipt.
        this.index.invalidateHostStructure(renamed instanceof TFolder && this.initialIndexComplete && this.index.hasPhysicalBaseline());
        if (!(renamed instanceof TFile)) {
          if (renamed instanceof TFolder && this.initialIndexComplete && this.index?.hasPhysicalBaseline()) {
            this.index.cancelRebuild("folder-rename");
            void this.index.renameFolder(oldPath, renamed, /** The root event may be the only callback for moved files. */
              (file, prior) => this.remapReactiveFilePath(file, prior)).catch(() => this.scheduleRebuild("vault:rename-folder-failed"));
            return;
          }
          // Startup without a hydrated graph still owns authoritative structural construction.
          this.scheduleRebuild("vault:rename-folder");
          return;
        }

        const wasMarkdown = oldPath.toLowerCase().endsWith(".md");
        const isMarkdown = renamed.extension === "md";
        if (wasMarkdown !== isMarkdown) {
          this.adjustCachedMarkdownFileCount(isMarkdown ? 1 : -1);
          this.notifyIndexStatus();
        }
        // The startup-registered path-preference owner already remapped navigation and sessions.

        // Preserve a genuinely dirty file across the path change, but a clean rename is not itself a
        // re-index trigger. GraphIndex remaps path-keyed graph/evidence/search state in O(degree).
        this.remapReactiveFilePath(renamed, oldPath);
        this.index?.renameFile(oldPath, renamed);
      }));
    this.registerEvent(this.app.metadataCache.on("resolve", (file) => {
      if (this.app.vault.getFileByPath(file.path) === file) {
        this.index.refreshVisibleHostMetadataPreviews(file.path);
        void this.index.refreshVisiblePresentation(file.path);
      }
    }));
    this.registerEvent(this.app.metadataCache.on("changed", (file) => {
      if (this.pathPolicyChanging || !canIndexPath(this.app, file.path)) return;
      const previousSourceRevision = this.indexDirtyRevision;
      /** Capture preview freshness after this event's source revision has been advanced. */
      const refreshVisible = (): void => {
        void this.index.refreshVisiblePresentation(file.path);
        if (this.index.refreshVisibleHostMetadataPreviews(file.path, previousSourceRevision)) this.scheduleVisibleMetadataRefresh(file.path);
      };
      this.pruneManagedMetadataWrites();
      // MetadataCache can emit one final `changed` notification for a TFile that Vault has already
      // deleted. Treat that event as stale. Re-queuing the vanished path would make the incremental
      // patch report `needs-rebuild` and unnecessarily rebuild the whole graph after deletion.
      if (file.extension === "md" && this.app.vault.getFileByPath(file.path) !== file) {
        if (!this.app.vault.getFileByPath(file.path)) this.dirtyMarkdownPaths.delete(file.path);
        this.settlePatchOnlyBacklogIfIdle();
        return;
      }
      const managed = (this.managedMetadataWrites.get(file.path) ?? 0) > Date.now();
      // Exact-pair publication owns managed saves on a settled graph. During startup the
      // private full build can already hold this file's old stats or host-link facts. Keep
      // the native edit in its journal so a rejected build can retry and a successful build
      // still reconciles this owner's input.
      if (managed && !(file.extension === "md" && (this.initialIndexMarkdownChanges || this.isInterruptedGraphStartup()))) {
        refreshVisible();
        return;
      }
      if (!managed) this.managedMetadataWrites.delete(file.path);
      const renameSuppression = this.renameMetadataSuppressions.get(file.path);
      if (renameSuppression && renameSuppression.until > Date.now() &&
          renameSuppression.mtime === file.stat.mtime && renameSuppression.size === file.stat.size) {
        // Obsidian commonly emits metadataCache.changed after a pure rename. The TFile and contents
        // are unchanged, and GraphIndex already remapped the path synchronously above.
        refreshVisible();
        return;
      }
      if (renameSuppression) this.renameMetadataSuppressions.delete(file.path);
      if (file.extension === "md") {
        // A real edit replaces the earlier discovery-only receipt, even on the same path.
        this.preRestoreInventoryCreatePaths?.delete(file.path);
        this.dirtyMarkdownPaths.add(file.path);
      }
      // A file created by K-Plex is already present optimistically, but normal metadata changes are
      // still allowed through the incremental patch path. This reconciles aliases/body fields and
      // plugin-generated content without waiting for, or triggering, a whole-vault rebuild.
      this.scheduleRebuild("metadata:changed", file);
      refreshVisible();
    }));
    // metadataCache.resolved fires in large waves during startup and after a single link edit.
    // `changed`, vault create/delete/rename and explicit K-Plex edits already cover semantic
    // invalidation without turning one relationship move into a whole-vault rebuild storm.
  }

  /** Move any queued edit and recognize redundant metadata notifications after a proven rename. */
  private remapReactiveFilePath(file: TFile, oldPath: string): void {
    if (this.dirtyMarkdownPaths.delete(oldPath)) this.dirtyMarkdownPaths.add(file.path);
    this.renameMetadataSuppressions.set(file.path, { mtime: file.stat.mtime, size: file.stat.size, until: Date.now() + 5000 });
  }

  /** One native descendant retirement clears file-owned work whether reported alone or through its folder. */
  private retireReactiveMarkdownFile(file: TFile): void {
    this.countDeletedMarkdownFile(file);
    this.dirtyMarkdownPaths.delete(file.path);
    this.managedMetadataWrites.delete(file.path);
    this.managedCreatedPaths.delete(file.path);
    this.managedCreatedFiles.delete(file);
    this.renameMetadataSuppressions.delete(file.path);
  }

  /** Count each physical Markdown deletion once across overlapping folder and child events. */
  private countDeletedMarkdownFile(file: TFile): void {
    if (this.deletedMarkdownFiles.has(file)) return;
    this.deletedMarkdownFiles.add(file);
    this.adjustCachedMarkdownFileCount(-1);
  }

  private async waitForMetadataCacheStability(): Promise<number> {
    const started = perfNow();
    const markdownFiles = this.app.vault.getMarkdownFiles().length;
    if (markdownFiles === 0) {
      return 0;
    }

    // `resolvedLinks` is public API and, after the initial metadata pass, normally contains an
    // entry for essentially every Markdown source. Do not require exactly 100% because plugins,
    // ignored files, and timing differences can make the counts differ slightly. We additionally
    // require the count to stay unchanged for a short quiet window.
    const maxWaitMs = 4000;
    const quietWindowMs = 350;
    const pollMs = 100;
    const minimumCoverage = 0.95;
    let lastCount = Object.keys(this.app.metadataCache.resolvedLinks).length;
    let stableSince = perfNow();

    while (perfNow() - started < maxWaitMs) {
      await new Promise<void>((resolve) => window.setTimeout(resolve, pollMs));
      const now = perfNow();
      const count = Object.keys(this.app.metadataCache.resolvedLinks).length;
      if (count !== lastCount) {
        lastCount = count;
        stableSince = now;
      }
      const coverage = markdownFiles > 0 ? count / markdownFiles : 1;
      if (coverage >= minimumCoverage && now - stableSince >= quietWindowMs) {
        break;
      }
    }

    return lastCount;
  }

  private runtimePatchDelayMs(reason: string): number {
    if (reason !== "metadata:changed" && reason !== "coalesced-backlog" && reason !== "interval") return 1100;
    let maxDirtyBytes = 0;
    for (const path of this.dirtyMarkdownPaths) {
      const file = this.app.vault.getAbstractFileByPath(path);
      if (file instanceof TFile) maxDirtyBytes = Math.max(maxDirtyBytes, file.stat.size ?? 0);
    }
    // Large Excalidraw Markdown files can be megabytes even when only a tiny semantic fragment is
    // relevant to K-Plex. Give bursts of autosaves a slightly longer quiet window so we parse the
    // final state once instead of repeatedly cloning/scanning a large drawing payload.
    const delayMs = maxDirtyBytes >= 1024 * 1024 ? 2400
      : maxDirtyBytes >= 512 * 1024 ? 1800
        : maxDirtyBytes >= 128 * 1024 ? 1400
          : 1100;
    return delayMs;
  }

  /** Collapse a host event burst, then run visible sources in the priority lane. Only a
   * synchronous canonical file commit can retire its matching reactive backlog entry. */
  private scheduleVisibleMetadataRefresh(path: string): void {
    if (!this.hasVisibleKplexSurface() || this.unloading) return;
    this.visibleMetadataPaths.add(path);
    if (this.isBackgroundIndexingPaused()) return;
    if (this.visibleMetadataTimer !== null) window.clearTimeout(this.visibleMetadataTimer);
    this.visibleMetadataTimer = window.setTimeout(() => {
      this.visibleMetadataTimer = null;
      const paths = [...this.visibleMetadataPaths];
      this.visibleMetadataPaths.clear();
      const preparationStarted = perfNow();
      this.supportEvents.record("semantic-preparation-pending", { category: "index", outcome: "pending", count: paths.length });
      void (async () => {
        for (const selected of paths) {
          if (this.unloading || !this.hasVisibleKplexSurface()) return;
          const index = this.index, revision = this.indexDirtyRevision;
          let committed = false;
          const finished = await index.refreshVisibleMarkdownPath(selected, /** A newer edit keeps its own assessment. */ path => {
            if (this.initialIndexComplete && index === this.index && revision === this.indexDirtyRevision && this.dirtyMarkdownPaths.delete(path)) {
              committed = true;
              // Keep the pending coordinator acknowledgement even if a later deletion drains
              // all remaining files through settlePatchOnlyBacklogIfIdle before the debounce.
              this.indexBacklogReasons.add("metadata:committed");
            }
          });
          // A visible writer can finish all the work before the background debounce fires.
          // Reuse the normal empty-batch acknowledgement only after the writer releases its
          // lane. A newer event, cancelled writer or another owner keeps the original timer.
          if (finished && committed && !this.unloading && this.initialIndexComplete && this.indexDirty
            && index === this.index && revision === this.indexDirtyRevision && !this.dirtyMarkdownPaths.size
            && this.rebuildTimer !== null && !this.rebuildTask && this.hasIndexMaintenanceDemand() && !this.isBackgroundIndexingPaused()
            && !index.isOnDemandMode() && index.size > 0 && index.isFullSnapshotHydrated()
            && !index.hasPendingStructuralMaintenance() && !index.hasPendingSnapshotHydration()
            && [...this.indexBacklogReasons].every(reason => reason === "metadata:changed" || reason === "metadata:committed")) {
            window.clearTimeout(this.rebuildTimer);
            this.rebuildTimer = null;
            await this.rebuildIndex(false, false, "metadata:committed");
          }
        }
      })().catch(/** Preserve the existing local error while exporting only a finite failure category and duration. */ error => {
        this.supportEvents.record("semantic-preparation-failure", { category: "index", outcome: "failed", durationMs: perfNow() - preparationStarted });
        console.error("K-Plex visible source preparation failed", error);
      });
    }, 120);
  }

  /** A rejected full save must repair the current graph through the usual demand and pause checks. */
  requestSnapshotStructureRecovery(index: GraphIndex): void {
    if (this.index === index && !this.unloading) this.scheduleRebuild("vault:snapshot-structure");
  }

  /** Advance the public observation on every request. Only a live, queued Markdown owner
   * can be accounted separately inside an active startup build. Never infer one from a reason. */
  private scheduleRebuild(reason = "unknown", file?: TFile): void {
    if (this.pathPolicyChanging || file && !canIndexPath(this.app, file.path)) return;
    this.indexDirty = true;
    this.indexDirtyRevision += 1;
    const changes = this.initialIndexMarkdownChanges;
    if (changes && reason === "metadata:changed" && file?.extension === "md" && this.dirtyMarkdownPaths.has(file.path)
      && this.app.vault.getFileByPath(file.path) === file) {
      changes.owners.set(file.path, ++changes.count);
    }
    if (reason === "vault:create") this.pendingCreateRevision = this.indexDirtyRevision;
    this.indexBacklogReasons.add(reason);
    const startupRecovery = this.isInterruptedGraphStartup();
    if (startupRecovery) {
      const previous = this.incompleteAutomaticBuild;
      this.initialIndexQuietMs = previous?.index === this.index ? previous.quietMs ?? 1100 : 1100;
      this.startupGraphQuietUntil = perfNow() + this.initialIndexQuietMs;
    }
    this.notifyIndexStatus();
    if (startupRecovery) {
      this.scheduleStartupGraphRetry(this.index);
      return;
    }
    if (!this.hasIndexMaintenanceDemand() || !this.initialIndexComplete || this.rebuildTask || this.isBackgroundIndexingPaused()) return;
    if (this.rebuildTimer !== null) {
      window.clearTimeout(this.rebuildTimer);
    }
    const delayMs = this.runtimePatchDelayMs(reason);
    this.rebuildTimer = window.setTimeout(() => {
      this.rebuildTimer = null;
      void this.rebuildIndex(false, false, reason);
    }, delayMs);
  }

  /** A successful complete build covers its captured create, never a newer native creation. */
  private retireCoveredCreateReason(revision: number): void {
    if (this.pendingCreateRevision === revision) this.indexBacklogReasons.delete("vault:create");
    this.preRestoreInventoryCreatePaths = null;
  }

  async onKplexViewOpened(hostLeaf?: WorkspaceLeaf, session?: KplexDocumentSession): Promise<void> {
    this.openKplexViews += 1;
    this.indexViewOpened = true;
    if (!this.layoutReady) return;
    if (hostLeaf && (!session || this.documentSession(hostLeaf) === session)) void this.restorePersistedSidecar(hostLeaf);
    await this.ensureIndexReady("view-open");
  }

  /** Native workspace hydration may arrive after onOpen when the plugin is already initialized. */
  onKplexViewStateRestored(hostLeaf: WorkspaceLeaf, session: KplexDocumentSession): void {
    if (!this.layoutReady || this.documentSession(hostLeaf) !== session) return;
    void this.restorePersistedSidecar(hostLeaf).catch(/** Restoration failures remain local and do not create replacement native panes. */ error => console.error("K-Plex document-session restore failed", error));
  }

  onKplexViewClosed(hostLeaf?: WorkspaceLeaf, session?: KplexDocumentSession): void {
    if (hostLeaf && (!session || (hostLeaf.view instanceof KplexView || hostLeaf.view instanceof KplexSidepanelView) && hostLeaf.view.documentSession === session)) {
      this.restoreCollapsedPlex(hostLeaf);
      this.deleteSidecarOwner(hostLeaf);
      this.sidecarMovingHosts.delete(hostLeaf);
    }
    this.openKplexViews = Math.max(0, this.openKplexViews - 1);
    if (this.openKplexViews > 0) return;
    if (!this.hasIndexMaintenanceDemand() && this.rebuildTimer !== null) {
      window.clearTimeout(this.rebuildTimer);
      this.rebuildTimer = null;
    }
    // Explicit Eager pre-canvas preparation keeps its existing background owner. Otherwise a
    // completed demand-driven graph, or an iOS first build, releases work with the last canvas;
    // already persisted source/checkpoint work remains reusable on reopening.
    if (!this.hasIndexMaintenanceDemand() && (this.initialIndexComplete || Platform.isIosApp)) this.index.cancelRebuild("view-closed");
    // A completed graph's pending cache save must survive closing its last surface. Otherwise a
    // corrected ontology/topology cache can be lost and the next reload repeats global recovery.
    // Partial/on-demand graphs retain the existing cancellation and never become complete caches.
    if (!this.index.isFullSnapshotHydrated()) this.index.cancelPendingPersistence();
  }

  /** Close source recovery before declaring eager startup complete.
   * Vocabulary adoption preserves a usable scene but does not provide global relationships. Eager
   * recovery completes them with the existing foreground-preemptible batched full compiler; events
   * arriving during that pass remain in the normal patch backlog. On-demand keeps local semantics.
   */
  private async adoptInitialSourceIndex(): Promise<void> {
    this.initialSourceIndexIncomplete = false;
    const index = this.index;
    const recovery = this.initialIndexRepairRecovery?.index === index ? this.initialIndexRepairRecovery : undefined;
    if (recovery) recovery.adoptions++;
    let adopted: boolean;
    let coveredCreateRevision: number | null = null;
    try {
      adopted = await index.adoptStartupSources({deferVocabulary: !index.isOnDemandMode()});
      if (adopted && !this.unloading && this.index === index && !index.isOnDemandMode()
        && index.hasSourceBackedStartup()) {
        const startupRecovery = this.isInterruptedGraphStartup();
        if ((startupRecovery && this.isStartupGraphRetryDeferred(index))
          || (recovery && (!index.hasReusableSourceInventory() || index.hasPendingStructuralMaintenance()))) adopted = false;
        else {
          if (recovery) {
            recovery.builds++;
            recovery.build ??= perfNow();
          }
          coveredCreateRevision = this.pendingCreateRevision;
          adopted = await this.initialIndexBuild(index, "reuse", {
            trigger: "startup:source-adoption", backlog: [...this.indexBacklogReasons], pendingMarkdown: this.dirtyMarkdownPaths.size,
          });
        }
      }
    }
    catch (error) {
      if (!this.unloading && this.index === index) { this.initialSourceIndexIncomplete = true; this.notifyIndexStatus(); }
      throw error;
    }
    if (this.unloading || this.index !== index) return;
    // A concurrent complete fallback can retire source adoption while its await is settling.
    // Its certified completion must not be overwritten by the retired adopter's false result.
    adopted ||= this.initialIndexComplete && index.isFullSnapshotHydrated() && !index.hasSourceBackedStartup();
    this.initialSourceIndexIncomplete = !adopted;
    this.initialIndexComplete = adopted;
    if (adopted) {
      if (coveredCreateRevision !== null) this.retireCoveredCreateReason(coveredCreateRevision);
      for (const reason of ["startup:no-snapshot", "startup:stale-snapshot", "startup:partial-restore-incomplete", "startup:initial-index"]) {
        this.indexBacklogReasons.delete(reason);
      }
      if (coveredCreateRevision !== null) this.retireCoveredMarkdownBacklog();
      if (!this.preRestoreUncoveredChanges && this.indexBacklogReasons.size === 0 && this.dirtyMarkdownPaths.size === 0) {
        this.indexDirty = false;
      }
      if (this.indexDirty && this.hasIndexMaintenanceDemand()) this.scheduleRebuild("startup:post-initial-backlog");
      if (!this.indexDirty && !index.isOnDemandMode()) index.finishStartupSnapshot();
    } else this.scheduleStartupGraphRetry(index);
    this.notifyIndexStatus();
  }

  /** Retire patch/scheduling reasons only after publication consumed every dirty source.
   * Structural, policy and unknown causes retain independent ownership. */
  private retireCoveredMarkdownBacklog(): void {
    if (this.dirtyMarkdownPaths.size) return;
    for (const reason of ["metadata:changed", "vault:create-markdown", "coalesced-backlog", "interval", "view-open", "view-visible", "startup:post-initial-backlog"]) {
      this.indexBacklogReasons.delete(reason);
    }
    this.preRestoreUncoveredChanges = this.indexBacklogReasons.size > 0;
  }

  /** Only the current admitted eager lifetime with actual policy/demand may resume failed startup. */
  private canResumeInitialSourceIndex(index: GraphIndex): boolean {
    return !this.unloading && this.layoutReady && this.indexPreparationAdmitted && this.index === index
      && !this.initialIndexComplete && !index.isOnDemandMode()
      && (this.startupIndexPolicy.beforeView || this.explicitIndexPreparationRequested
        || this.openKplexViews > 0 || this.hasVisibleKplexSurface());
  }

  /**
   * Consume genuine settled source/semantic recovery through the existing startup owners.
   * A single continuation joins preparation and initial adoption before considering the latest
   * fenced signal. Signals arriving during an attempt coalesce, rather than being lost or spawning
   * parallel adopters. GraphIndex suppresses unchanged readiness stamps; this loop starts no timer,
   * recursively retries no failure, and never schedules work merely because an attempt returned false.
   */
  resumeInitialSourceIndex(index: GraphIndex, key: string, isCurrent: () => boolean): void {
    if (!this.canResumeInitialSourceIndex(index) || !isCurrent()) return;
    if (this.initialSourceRecovery?.index === index && this.initialSourceRecovery.key === key) return;
    const repair = this.initialIndexRepairRecovery;
    if (repair?.index === index) {
      repair.signals++;
      repair.ready ??= perfNow();
    }
    this.initialSourceRecovery = { index, key, isCurrent };
    if (this.initialSourceRecoveryTask) return;
    const task: Promise<void> = Promise.resolve().then(/** Drain only newly notified recovery, serially after the original owners. */ async () => {
      try {
        while (this.initialSourceRecovery) {
          const recovery = this.initialSourceRecovery;
          this.initialSourceRecovery = null;
          if (this.indexPreparationTask) await this.indexPreparationTask.catch(/** Original callers own errors; genuine recovery rechecks the retained source baseline. */ () => undefined);
          if (this.initialIndexTask) await this.initialIndexTask.catch(/** A rejected adopter releases its owner before a meaningful new signal is consumed. */ () => undefined);
          if (!this.initialSourceIndexIncomplete || !this.canResumeInitialSourceIndex(recovery.index) || !recovery.isCurrent()) continue;
          if (this.initialIndexRepairRecovery?.index === recovery.index) this.initialIndexRepairRecovery.resumes++;
          try { await this.ensureInitialIndex(); }
          catch (error) { console.error('[K-Plex] Initial source recovery failed', error); }
        }
      } finally {
        // Release before this promise settles. A notification in a later microtask must not join
        // an already-drained continuation and leave its new signal without an owner.
        if (this.initialSourceRecoveryTask === task) this.initialSourceRecoveryTask = null;
      }
    });
    this.initialSourceRecoveryTask = task;
    void task.catch(/** Unexpected notification failure remains explicit without affecting a newer continuation. */ error => {
      console.error('[K-Plex] Initial source recovery failed', error);
    });
  }

  /**
   * Join initialization after restore classification, then queue any still-uncovered startup work.
   * A visible view can finish the local baseline while Sidecar/snapshot restore awaits; its resolved
   * initialization promise cannot retire a later restore backlog. Reuse normal reconciliation
   * rather than declaring that backlog clean or starting a second initialization owner.
   */
  private async finishStartupIndexPreparation(): Promise<void> {
    await this.ensureInitialIndex();
    if (!this.unloading && this.initialIndexComplete && !this.indexDirty && !this.index.isOnDemandMode()) this.index.finishStartupSnapshot();
    if (!this.unloading && this.initialIndexComplete && this.indexDirty && this.hasIndexMaintenanceDemand()) {
      this.scheduleRebuild("startup:post-initial-backlog");
    }
  }

  /** Admit the existing startup owners once; host setup and native view mounting never await it. */
  private prepareIndexIfRequested(replacedPathPolicy = false): void {
    if (this.unloading || !this.layoutReady) return;
    if (this.startupIndexPolicy.beforeView || this.indexViewOpened || this.explicitIndexPreparationRequested) {
      void this.startIndexPreparation(!this.explicitIndexPreparationRequested, replacedPathPolicy).catch(error => console.error("K-Plex startup preparation failed", error));
    }
  }

  /** Successful preparation is shared for this lifetime; incomplete initial indexing can resume. */
  private startIndexPreparation(completeInitial = true, replacedPathPolicy = false): Promise<void> {
    if (this.pathPolicyChanging || this.unloading || !this.layoutReady) return Promise.resolve();
    if (this.indexPreparationTask) return this.indexPreparationTask;
    this.indexPreparationAdmitted = true;
    this.startupDiagnostics.mark("index-admitted");
    const task = Promise.resolve().then(async () => {
      if (this.unloading) return;
      this.index.admitPreparation();
      // Independent URL inventory must not hold P3 ahead of an Eager graph's P4 hydration.
      // Local mode keeps its existing independent discovery while requested neighborhoods prepare.
      if (this.index.isOnDemandMode()) void this.index.startBackgroundUrlIndex();
      if (!this.indexSearchPrimed) {
        await this.index.primePhysicalSearchCatalog();
        if (this.unloading) return;
        this.indexSearchPrimed = true;
      }
      if (this.unloading) return;
      const hostCenter = this.startupGraphSeedPaths()[0];
      if (hostCenter) void this.index.withForegroundPriority(() => this.index.publishHostMetadataPreview(hostCenter), 1);
      // Restore only after Obsidian's workspace/vault layout is ready. Restoring earlier can
      // temporarily hydrate real files as virtual nodes on mobile while the vault tree is still
      // settling, producing the misleading "ghost then real" startup scene.
      const startupSeedPaths = this.startupGraphSeedPaths();
      const restoreStarted = perfNow();
      this.supportEvents.record("cache-restore-start", { category: "cache" });
      let restored: Awaited<ReturnType<GraphIndex["restorePersistedSnapshot"]>>;
      try {
        this.snapshotRestoreTask ??= this.index.restorePersistedSnapshot(startupSeedPaths, {deferEagerVocabulary: true, deferEagerUrlRestore: true});
        restored = await this.snapshotRestoreTask;
      } catch (error) {
        this.supportEvents.record("cache-restore-failure", { category: "cache", outcome: "failed", durationMs: perfNow() - restoreStarted });
        this.snapshotRestoreTask = null;
        throw error; // A later genuine demand may retry unavailable storage. No retry timer is added.
      }
      if (this.unloading) return;
      this.supportEvents.record("cache-restore-end", { category: "cache", outcome: restored.restored ? "complete" : "unavailable", durationMs: perfNow() - restoreStarted });
      if (restored.restored) {
        await this.refreshBookmarkedEntryPoints();
      }
      if (this.unloading) return;
      this.classifyPreRestoreChanges(restored.fresh);
      if (!restored.fresh) {
        this.indexDirtyRevision += 1;
        this.indexBacklogReasons.add(restored.restored ? "startup:stale-snapshot" : "startup:no-snapshot");
      }

      this.preRestoreListenerCleanup?.();
      this.registerReactiveIndexListeners();
      // The retired cache leaves an empty owner. Build the new Eager graph in one pass so
      // transient source previews cannot hold the already-admitted replacement incomplete.
      if (replacedPathPolicy && !this.index.isOnDemandMode()) await this.performRebuild(false, true, "index-path-policy", true);
      else if (completeInitial || replacedPathPolicy) await this.finishStartupIndexPreparation();
    });
    this.indexPreparationTask = task;
    this.notifyIndexStatus();
    void task.catch(() => {if (this.indexPreparationTask === task) this.indexPreparationTask = null;});
    return task;
  }

  /** Join the existing startup authority; only a complete initial index retains the settled task. */
  private async ensureInitialIndex(): Promise<void> {
    if (this.pathPolicyChanging || this.unloading) return;
    if (this.initialIndexTask) {
      return this.initialIndexTask;
    }
    const deferred = this.initialIndexDeferred;
    if (deferred?.index === this.index && (this.rebuildTimer !== null || this.index.isBuilding())) return;
    this.initialIndexDeferred = null;
    this.initialIndexTask = (async () => {
      if (!this.layoutReady) {
        return;
      }

      if (this.index.isOnDemandMode()) {
        const ready = await this.index.initializeOnDemandBaseline(this.startupGraphSeedPaths());
        if (this.unloading) return;
        this.initialIndexComplete = ready;
        if (ready) {
          this.indexDirty = false;
          this.indexBacklogReasons.clear();
          this.dirtyMarkdownPaths.clear();
          void this.index.startBackgroundUrlIndex();
        }
        this.notifyIndexStatus();
        return;
      }

      // A preview neighborhood can already be on screen while the complete persisted graph is
      // still hydrating. Keep the UI usable, but do not declare the authoritative index ready
      // (or allow persistence/reconciliation against the preview) until that background restore
      // finishes. View rendering itself does not await this task.
      if (this.index.hasPendingSnapshotHydration()) {
        const hydrated = await this.index.waitForSnapshotHydration();
        if (this.unloading) return;
        if (!hydrated.restored) {
          this.noteInterruptedHydration();
        } else {
          await this.refreshBookmarkedEntryPoints();
          if (this.unloading) return;
          if (!hydrated.fresh) {
            this.indexDirty = true;
            this.indexBacklogReasons.add("startup:stale-snapshot");
          }
        }
      } else if (this.index.size > 0 && !this.index.hasPhysicalBaseline() && !this.index.hasRestoredCheckpoint()) {
        // The preview task failed after it had already returned a usable partial scene. Fall back
        // to a normal rebuild instead of ever treating that partial scene as the complete index.
        this.noteInterruptedHydration();
      }

      // Source recovery first preserves current views and vocabulary. Eager startup must also
      // complete global relationships before its coordinator can report the initial index ready.
      if (this.index.hasSourceBackedStartup() && !this.index.hasIncrementalRestorePatch?.()) {
        // The retiring adopter already joined the live pass. Its release notification will
        // recheck current authority after this task unwinds, even without a visible canvas.
        if (this.initialIndexRepairRecovery?.index === this.index && this.initialSourceIndexIncomplete
          && (this.index.hasActiveSourcePreparation() || this.index.hasQueuedRestartRetry())) return;
        await this.adoptInitialSourceIndex();
        return;
      }

      // A fresh, fully hydrated semantic snapshot is already the initial index. Do not make mobile
      // users wait for MetadataCache's startup quiet window when there is literally nothing to
      // reconcile. Reactive listeners will mark the snapshot dirty if a real change arrives.
      if (!this.indexDirty && this.index.size > 0 && this.index.isFullSnapshotHydrated()) {
        this.initialIndexComplete = true;
        this.notifyIndexStatus();
        return;
      }
      if (!this.metadataStabilized) {
        this.metadataStabilityPromise ??= this.waitForMetadataCacheStability();
        await this.metadataStabilityPromise;
        if (this.unloading) return;
        this.metadataStabilized = true;
      }

      // Warm startup: a semantic IndexedDB snapshot already contains the entire graph. When the
      // physical vault structure is unchanged, patch only Markdown files whose mtimes differ from
      // the snapshot instead of reparsing/re-resolving every note. This is the common case after
      // editing a few notes between Obsidian sessions and is especially important for 20k+ vaults.
      if (this.indexDirty && this.index.size > 0 && this.index.hasIncrementalRestorePatch()) {
        // Install the initial task before entering a repair whose progress callbacks can
        // synchronously request interval or visibility catch-up.
        const index = this.index;
        await Promise.resolve();
        if (this.unloading || this.index !== index) return;
        const patchRevision = this.indexDirtyRevision;
        const patched = await index.reconcileRestoredSnapshot();
        if (this.unloading || this.index !== index) return;
        if (patched.retired && index.hasSourceBackedStartup() && !index.hasIncrementalRestorePatch()) {
          this.initialIndexRepairRecovery = {index, started: perfNow(), adoptions: 0, signals: 0, resumes: 0, builds: 0};
        }
        if (patched.deferred && index.hasIncrementalRestorePatch()) {
          // A busy writer owns its release signal. A source flush can also fail permanently
          // without another notification. Give unchanged, inactive inputs one coalesced retry.
          const repeatedFailure = patched.deferred === "source-pending" && deferred?.reason === "source-pending"
            && deferred.index === index && deferred.revision === this.indexDirtyRevision && !index.hasActiveSourcePreparation();
          if (!repeatedFailure) {
            this.initialIndexDeferred = {index, revision: patchRevision, reason: patched.deferred};
            return;
          }
        }
        if (patched.reconciled) {
          // The completed graph also covers earlier *unsuccessful* initial requests. Otherwise
          // even a zero-file interval can misclassify startup:initial-index as a structural edit.
          for (const reason of ["startup:no-snapshot", "startup:stale-snapshot", "startup:partial-restore-incomplete", "startup:initial-index"]) {
            this.indexBacklogReasons.delete(reason);
          }
          if (patched.coveredSourceRevision !== undefined) {
            // Only discovery-only paths survive in this set. New file events remove their
            // own entry; a later structural creation keeps its independent revision.
            for (const path of this.preRestoreInventoryCreatePaths ?? []) this.dirtyMarkdownPaths.delete(path);
            this.preRestoreInventoryCreatePaths = null;
            if (this.pendingCreateRevision <= (index.getRestoreInventorySourceRevision?.() ?? 0)) {
              this.indexBacklogReasons.delete("vault:create");
            }
            // Only the recaptured tree and the owners that were actually repaired can
            // retire these native observations. Preserve newer edits and failed operations.
            if (patched.coveredTopology && patched.coveredSourceRevision === this.indexDirtyRevision
              && patched.coveredTopology.revision === index.getHostStructuralRevision() && !index.hasPendingStructuralMaintenance()) {
              for (const reason of ["vault:rename", "vault:rename-folder", "vault:delete"]) this.indexBacklogReasons.delete(reason);
              for (const path of patched.coveredTopology.owners) this.dirtyMarkdownPaths.delete(path);
              this.pruneMissingDirtyMarkdownPaths();
            }
            this.retireCoveredMarkdownBacklog();
            this.preRestoreUncoveredChanges = this.indexBacklogReasons.size > 0 || this.dirtyMarkdownPaths.size > 0;
          }
          this.initialIndexComplete = true;
          if (!this.preRestoreUncoveredChanges && (patched.coveredSourceRevision ?? patchRevision) === this.indexDirtyRevision &&
              this.indexBacklogReasons.size === 0 && this.dirtyMarkdownPaths.size === 0) {
            this.indexDirty = false;
          }
          this.notifyIndexStatus();
          if (!this.indexDirty) return;
          // A newer reactive event remains in the per-file backlog. Let the normal coordinator
          // patch it after this startup task releases its guard.
          if (this.hasIndexMaintenanceDemand()) this.scheduleRebuild("startup:post-initial-backlog");
          return;
        }
      }
      // Give iOS one paint/GC opportunity after Obsidian's own startup metadata wave before
      // allocating a second graph snapshot. This is deliberately small; it is not a polling loop.
      if (Platform.isIosApp) {
        await new Promise<void>((resolve) => window.setTimeout(resolve, 450));
      }

      if (this.unloading) return;

      if (this.indexDirty || this.index.size === 0) {
        // Startup itself is already an allow-closed demand lane; do not mark an empty cold start as
        // an explicit forced rebuild, because that would bypass progressive first publication.
        await this.performRebuild(false, false, "startup:initial-index", true);
        if (this.index.hasSourceBackedStartup()) return;
      }
      if (this.unloading) return;
      // A progressive cold build may have published a useful neighborhood before cancellation.
      // Keep that graph navigable, but do not mistake partial publication for startup completion.
      this.initialIndexComplete = this.index.isFullSnapshotHydrated();
      this.notifyIndexStatus();

      // Changes during initial preparation stay with the existing coalesced owner. Opted-in
      // Eager preparation must drain them even before the first canvas opens.
      if (this.initialIndexComplete && this.indexDirty && this.hasIndexMaintenanceDemand()) this.scheduleRebuild("startup:post-initial-backlog");
    })().finally(() => {
      // Keep the resolved promise only after a complete initial index. If iOS work was cancelled
      // because the last K-Plex view closed, reopening must be able to resume the durable prewarm.
      if (!this.initialIndexComplete) {
        this.initialIndexTask = null;
        this.scheduleStartupGraphRetry(this.index);
      }
      else if (!this.unloading && !this.index.isOnDemandMode()) {
        if (!this.indexDirty) this.index.finishStartupSnapshot();
        void this.index.startBackgroundUrlIndex();
      }
    });
    return this.initialIndexTask;
  }

  async ensureIndexReady(reason = "view-open"): Promise<void> {
    if (!this.layoutReady) return;
    await this.startIndexPreparation();
    if (this.unloading) return;
    await this.ensureInitialIndex();
    if (this.unloading) return;
    if (this.isInterruptedGraphStartup() && this.incompleteAutomaticBuild?.startupTopology != null) return;
    await this.rebuildIndex(false, this.index.size === 0, reason);
  }

  async rebuildIndex(showNotice = false, force = false, reason = "direct"): Promise<void> {
    if (this.pathPolicyChanging) return;
    const firstExplicit = !this.indexPreparationAdmitted && showNotice;
    if (!this.indexPreparationAdmitted) {
      if (!showNotice) return;
      this.explicitIndexPreparationRequested = true;
      if (!this.layoutReady && !this.unloading) await new Promise<void>(resolve => this.layoutReadyWaiters.add(resolve));
      // The explicit builder supplies initial work; ordinary startup must not build it first.
      await this.startIndexPreparation(false);
      if (!this.indexPreparationAdmitted || this.unloading) return;
    }
    await this.performRebuild(showNotice, force, reason, false);
    if (firstExplicit && !this.unloading) {
      this.initialIndexComplete = this.index.isOnDemandMode() ? this.index.hasLocalBaseline() : this.index.isFullSnapshotHydrated();
      if (this.initialIndexComplete) void this.index.startBackgroundUrlIndex();
      this.notifyIndexStatus();
    }
  }

  /** A retired repair has a complete cached display but still lacks current source authority. */
  private isInterruptedGraphStartup(): boolean {
    const previous = this.incompleteAutomaticBuild;
    return !this.initialIndexComplete && (this.indexBacklogReasons.has("startup:partial-restore-incomplete")
      || this.initialIndexRepairRecovery?.index === this.index
      || previous?.startupTopology != null && previous.index === this.index);
  }

  /** One startup writer borrows the native event journal. Keep the public source revision
   * unchanged by this bookkeeping. Only the private compiler may discount an accounted edit.
   * A complete publication can also cover earlier native moves at the same structural revision.
   * Genuine repeated interruptions with no additional note progress back off to eight quiet
   * windows. Fresh topology, newly reusable sources and progress each restart at one window. */
  private async initialIndexBuild(index: GraphIndex, mode: "progressive" | "reuse" | "atomic", request: GraphBuildRequest): Promise<boolean> {
    if (this.initialIndexMarkdownChanges) return false;
    const revision = this.indexDirtyRevision;
    const startupTopology = this.isInterruptedGraphStartup() || !index.isFullSnapshotHydrated() ? index.getHostStructuralRevision() : null;
    const pendingStructure = ["vault:rename", "vault:rename-folder", "vault:delete"].filter(
      /** Only structural notifications already present at admission, never failed local repairs. */ reason => this.indexBacklogReasons.has(reason));
    const capturedTopology = pendingStructure.length ? startupTopology ?? index.getHostStructuralRevision() : null;
    const policyRevision = index.getSemanticPolicyRevision?.();
    const sourceReady = startupTopology !== null && index.hasReusableSourceInventory();
    // Resolver-only changes can retire a verified source batch without a Markdown dirty event.
    const maintenance = sourceReady && this.initialIndexRepairRecovery?.index === index
      ? index.getSourceMaintenanceRevision() : undefined;
    const previous = this.incompleteAutomaticBuild;
    const retry = previous?.index === index && previous.startupTopology != null && startupTopology !== null ? previous : null;
    const retryReason: GraphBuildRequest["retryReason"] = !retry ? undefined : retry.startupTopology !== startupTopology
      ? "topology-change" : !retry.sourceReady && sourceReady ? "source-ready"
        : retry.revision === revision && retry.retryNativeBinding ? "native-binding-rejected" : "source-change";
    const diagnostics = retry ? {...request, retryReason, retryQuietMs: this.initialIndexQuietMs} : request;
    const startupChanges: StartupMarkdownChanges = {count: 0, owners: new Map(), processed: 0};
    let bindingRejected = false;
    const options = {diagnostics, startupChanges,
      onNativeBindingRejected: () => {bindingRejected = true;},
      /** Only the exact receipt of a published source can retire a queued observation. */
      onCommitted: (path: string): void => {
        this.dirtyMarkdownPaths.delete(path);
        if (mode === "progressive") startupChanges.processed++;
      }};
    this.initialIndexMarkdownChanges = startupChanges;
    let published: boolean;
    try {
      published = mode === "progressive"
        ? await index.rebuildProgressively(this.startupGraphSeedPaths(), {
          ...options,
          // Keep the large-iOS checkpoint strategy after first neighborhood publication.
          prewarmBodyCache: Platform.isIosApp && this.app.vault.getMarkdownFiles().length > 5000,
        })
        : await index.rebuild({...options, ...(mode === "reuse" ? {retainSourceInventory: true} : {})});
    } finally {
      if (this.initialIndexMarkdownChanges === startupChanges) this.initialIndexMarkdownChanges = null;
    }
    // A move or deletion during hydration can predate the local update path. The full compiler
    // reconstructs the native tree. Require its inventory proof and fence a later event even
    // when it reuses the same backlog key. Unrelated Markdown work keeps its own receipts.
    if (published && capturedTopology !== null && !this.unloading && this.index === index
      && capturedTopology === index.getHostStructuralRevision() && index.isFullSnapshotHydrated()
      && !index.hasSourceBackedStartup() && index.canApplyLocalPhysicalCreate() && !index.hasPendingStructuralMaintenance()) {
      for (const reason of pendingStructure) this.indexBacklogReasons.delete(reason);
    }
    if (startupTopology !== null && !this.unloading && this.index === index) {
      const {processed} = startupChanges;
      const repeated = retry && retryReason === "source-change" && retry.sourceReady === sourceReady
        && processed <= (retry.processed ?? 0) && startupTopology === index.getHostStructuralRevision();
      const quietMs = repeated ? Math.min((retry.quietMs ?? 1100) * 2, 8800) : 1100;
      const inputsChanged = revision !== this.indexDirtyRevision
        || maintenance !== undefined && maintenance !== index.getSourceMaintenanceRevision();
      // Binding can detect a native change before its metadata notification arrives. Give that
      // exact failure one quiet retry for the captured inputs, without opening a rebuild loop.
      const retryNativeBinding = bindingRejected && !inputsChanged && retryReason !== "native-binding-rejected";
      this.incompleteAutomaticBuild = published || !this.hasIndexMaintenanceDemand() ? null
        : {index, revision, sourceReady, startupTopology, policyRevision, maintenance, quietMs, processed, retryNativeBinding};
      this.initialIndexQuietMs = !published && (inputsChanged || retryNativeBinding) ? quietMs : 0;
      this.startupGraphQuietUntil = this.initialIndexQuietMs ? perfNow() + this.initialIndexQuietMs : 0;
    }
    return published;
  }

  /** Re-entering recovery for the same preview is bookkeeping, not another input revision. */
  private noteInterruptedHydration(): void {
    this.indexDirty = true;
    if (this.indexBacklogReasons.has("startup:partial-restore-incomplete")) return;
    this.indexDirtyRevision += 1;
    this.indexBacklogReasons.add("startup:partial-restore-incomplete");
  }

  /** An incomplete automatic build can consume a new input or newly usable source authority once. */
  private isAutomaticBuildRetryBlocked(index: GraphIndex): boolean {
    const previous = this.incompleteAutomaticBuild;
    if (!previous || previous.index !== index) return false;
    const startup = previous.startupTopology !== null;
    // A native move or ontology save may cancel a compiler without a Markdown event. Capture
    // those inputs at admission. Resuming the same view or reading status supplies no new proof.
    const topology = previous.startupTopology ?? previous.warmTopology;
    const sameInput = previous.revision === this.indexDirtyRevision
      && (topology === undefined || topology === index.getHostStructuralRevision())
      && (previous.maintenance === undefined || previous.maintenance === index.getSourceMaintenanceRevision())
      && (previous.policyRevision === undefined || previous.policyRevision === index.getSemanticPolicyRevision());
    return index.hasActiveSourcePreparation() || startup && index.hasPendingSourceAuthority()
      || sameInput && !previous.retryNativeBinding && (previous.sourceReady || !index.hasReusableSourceInventory());
  }

  private isStartupGraphRetryDeferred(index: GraphIndex): boolean {
    const previous = this.incompleteAutomaticBuild;
    return previous?.startupTopology != null && previous.index === index
      && (perfNow() < this.startupGraphQuietUntil || this.isAutomaticBuildRetryBlocked(index));
  }

  /** A finite repair waits for writer release or one source retry. Only an interrupted
   * graph without that repair uses the existing full-builder quiet window. */
  private scheduleStartupGraphRetry(index: GraphIndex): void {
    // A native callback can re-enter before the outer promise fields have been assigned.
    // The active writer owns the final progress measurement and the next retry deadline.
    if (this.initialIndexMarkdownChanges) return;
    const deferred = this.initialIndexDeferred;
    if (deferred?.index === index && !this.initialIndexComplete) {
      if (this.index !== index || this.unloading || this.initialIndexTask || this.rebuildTimer !== null
        || !this.hasIndexMaintenanceDemand() || index.isBuilding()) return;
      this.rebuildTimer = window.setTimeout(() => {
        this.rebuildTimer = null;
        if (!this.unloading && this.index === index && this.initialIndexDeferred === deferred
          && !this.initialIndexComplete && this.hasIndexMaintenanceDemand()) void this.ensureInitialIndex();
      }, deferred.reason === "busy" ? 0 : 1100);
      return;
    }
    const previous = this.incompleteAutomaticBuild;
    if (previous?.startupTopology == null || previous.index !== index || this.index !== index
      || this.unloading || !this.isInterruptedGraphStartup() || !this.indexDirty || this.initialIndexTask || this.rebuildTask
      || !this.hasIndexMaintenanceDemand() || this.isAutomaticBuildRetryBlocked(index)) return;
    // A changed topology or newly available inventory permits recovery after the ordinary
    // quiet period. Keep its original start time, even across repeated source notifications.
    if (this.initialIndexQuietMs > 1100 && (previous.startupTopology !== index.getHostStructuralRevision()
      || !previous.sourceReady && index.hasReusableSourceInventory())) {
      this.startupGraphQuietUntil -= this.initialIndexQuietMs - 1100;
      this.initialIndexQuietMs = 1100;
      if (this.rebuildTimer !== null) window.clearTimeout(this.rebuildTimer);
      this.rebuildTimer = null;
    }
    if (this.rebuildTimer !== null) return;
    this.rebuildTimer = window.setTimeout(() => {
      this.rebuildTimer = null;
      if (this.unloading || this.index !== index || !this.isInterruptedGraphStartup() || !this.hasIndexMaintenanceDemand()) return;
      if (perfNow() < this.startupGraphQuietUntil) {this.scheduleStartupGraphRetry(index);return;}
      if (!this.isAutomaticBuildRetryBlocked(index)) void this.ensureInitialIndex();
    }, Math.max(0, this.startupGraphQuietUntil - perfNow()));
  }

  /** Source or writer completion wakes retained recovery without manufacturing another edit revision. */
  resumeAutomaticRebuildAfterSourceRecovery(index: GraphIndex): void {
    if (this.isInterruptedGraphStartup() || this.initialIndexDeferred?.index === index) {this.scheduleStartupGraphRetry(index);return;}
    if (this.index !== index || this.incompleteAutomaticBuild?.index !== index || this.unloading || !this.indexDirty
      || !this.initialIndexComplete || this.rebuildTask || this.rebuildTimer !== null
      || !this.hasIndexMaintenanceDemand() || this.isBackgroundIndexingPaused() || this.isAutomaticBuildRetryBlocked(index)) return;
    this.rebuildTimer = window.setTimeout(() => {
      this.rebuildTimer = null;
      void this.rebuildIndex(false, false, "coalesced-backlog");
    }, 0);
  }

  /** Expose one passive receipt, without retaining paths or asking the source owner for work. */
  initialIndexJoinDiagnostics(): StartupJoinReceipt | undefined {
    return this.initialIndexJoin && {...this.initialIndexJoin};
  }

  /** Only report measured boundaries. A ready signal can be superseded before adoption. */
  initialIndexRepairDiagnostics() {
    const recovery = this.initialIndexRepairRecovery;
    if (!recovery || recovery.index !== this.index) return undefined;
    const {adoptions, signals, resumes, builds, started, ready, build} = recovery;
    return {adoptions, signals, resumes, builds,
      ...(build === undefined ? {} : {firstBuildMs: build - started}),
      ...(ready === undefined ? {} : {firstSignalMs: ready - started})};
  }

  /** Observe the current source pass outside any compiler or foreground priority lease.
   * Known moves can replace the pass while its flush is unwinding. Join at most one queued
   * or active successor per topology revision, sharing the initial deadline. A flush result
   * never grants authority. Builder selection rechecks the live inventory. While a
   * clipped preview remains useful, one finite sweep can extend the 90-second inactivity budget
   * by completing owners. Disposal and explicit rebuilds still release this observer immediately. */
  private async initialIndexAwaitActiveSources(index: GraphIndex, receipt: StartupJoinReceipt): Promise<void> {
    let release!: () => void;
    let cancelled = false, deadline = false;
    const interrupted = new Promise<void>(/** Retain only the observer's cancellation handle. */
      resolve => { release = resolve; });
    /** Retire the observer even when the owner settled earlier in this turn. */
    const cancel = (): void => { cancelled = true; release(); };
    this.initialIndexSourceRelease = cancel;
    receipt.outcome = "waiting";
    receipt.waits++;
    const started = perfNow(), budget = 90_000;
    let sweep = index.activeSourceSweep();
    /** A header comparison may hand off to a sweep after the join starts. Never follow a second
     * sweep or extend the deadline for a new event, a status notification or a queued retry. */
    const expire = (): void => {
      const current = index.activeSourceSweep();
      sweep ??= current;
      if (current && current === sweep && current.advancedAt > started && index.hasRejectedStructuralPreview()
        && !this.unloading && this.index === index && (!Platform.isIosApp || this.hasIndexMaintenanceDemand())) {
        const remaining = current.advancedAt + budget - perfNow();
        if (remaining > 0) {
          timer = window.setTimeout(expire, remaining);
          return;
        }
      }
      deadline = true;
      release();
    };
    let timer = window.setTimeout(expire, budget);
    try {
      let handoffRevision: number | undefined;
      for (;;) {
        const topology = index.getHostStructuralRevision();
        await Promise.race([index.flushSourceRepository(), interrupted]);
        if (deadline) { receipt.outcome = "deadline"; return; }
        if (cancelled || this.unloading || this.index !== index || this.initialIndexComplete
          || Platform.isIosApp && !this.hasIndexMaintenanceDemand()) {
          receipt.outcome = "cancelled";
          return;
        }
        if (index.hasReusableSourceInventory()) { receipt.outcome = "ready"; return; }
        if (index.isWaitingForNativeResolution()) { receipt.outcome = "native"; return; }
        if (!index.hasRejectedStructuralPreview() && !index.hasInterruptedRenamePreview()) {
          receipt.outcome = "preview";
          return;
        }
        // The retiring flush can resolve before the replacement's short admission timer.
        // A quiet failure, a repeated revision or a new full sweep cannot prolong this wait.
        const revision = index.getHostStructuralRevision();
        if (sweep || revision === handoffRevision || !(index.hasQueuedRestartRetry()
          || revision !== topology && index.hasActiveSourcePreparation())) {
          receipt.outcome = "incomplete";
          return;
        }
        sweep = index.activeSourceSweep();
        handoffRevision = revision;
        receipt.handoffs++;
      }
    } catch {
      receipt.outcome = "failed";
    } finally {
      receipt.elapsedMs = Math.max(0, perfNow() - started);
      window.clearTimeout(timer);
      if (this.initialIndexSourceRelease === cancel) this.initialIndexSourceRelease = null;
    }
  }

  /** Run the host rebuild workflow and report localized progress/completion while retaining the
   * existing semantic publication and cancellation ownership. Known startup backlog plus covered
   * patch/scheduling reasons remains with source adoption when no dirty Markdown owner is owed;
   * genuine structural work, dirty sources and explicit rebuilds keep their existing admission. */
  private async performRebuild(showNotice: boolean, force: boolean, reason: string, allowClosed: boolean): Promise<void> {
    if (this.unloading) return;
    if (force || showNotice) this.initialIndexSourceRelease?.();
    // Hydration finishing does not retire the initial owner: source closure and finite repair
    // can still be awaiting work. Periodic/reactive catch-up must join that owner before deciding
    // on another writer. The owner's own allow-closed fallback must never await itself.
    if (!force && !showNotice && !allowClosed && !this.initialIndexComplete && !this.index.isOnDemandMode()
      && (this.initialIndexTask || this.index.hasIncrementalRestorePatch?.() || this.initialIndexRepairRecovery?.index === this.index)) {
      await (this.initialIndexTask ?? this.ensureInitialIndex());
      if (this.unloading || !this.initialIndexComplete) return;
    }
    if (this.index.hasPendingStructuralMaintenance()) await this.index.waitForStructuralMaintenance();
    if (this.unloading) return;
    // A terminal rejection cannot be retried against the same saved graph. Hand off to
    // the existing source adopter instead of pausing its inventory with a warm rebuild.
    if (allowClosed && !force && !showNotice && !this.initialIndexComplete && reason === "startup:initial-index"
      && this.initialIndexRepairRecovery?.index === this.index && this.index.hasSourceBackedStartup()) {
      await this.adoptInitialSourceIndex();
      return;
    }
    // Reactive backlog can arrive after a preview but before optional cache hydration finishes.
    // The initial coordinator owns the final restore/reconciliation decision; rebuilding the
    // preview here would race that owner and reset a usable cached scene to a cold build.
    // Hydration can be installed while the initial owner awaits host metadata or structural work.
    // That owner's own cold-start call must join the actual restore directly, never its own task.
    if (!force && !showNotice && this.index.hasPendingSnapshotHydration()) {
      if (allowClosed && reason === "startup:initial-index") {
        const restored = await this.index.waitForSnapshotHydration();
        if (!restored.restored) {
          this.noteInterruptedHydration();
        } else {
          await this.refreshBookmarkedEntryPoints();
          if (!restored.fresh) {
            this.indexDirty = true;
            this.indexBacklogReasons.add("startup:stale-snapshot");
          }
        }
        if (this.unloading) return;
        // A late graph-cache failure can still retain durable sources. Keep the same initial
        // adoption decision as a restore that was already pending when this owner first ran.
        if (this.index.hasSourceBackedStartup() && !this.index.hasIncrementalRestorePatch?.()) {
          await this.adoptInitialSourceIndex();
          return;
        }
      } else await this.ensureInitialIndex();
      if (this.unloading) return;
    }
    // A rename can invalidate private hydration while a later edit remaps the public preview.
    // Its exact publication proof has retired, but a usable preview can still wait for source
    // comparison. This scheduling decision never certifies it for a patch or grants authority.
    if (allowClosed && !force && !showNotice && reason === "startup:initial-index"
      && !this.incompleteAutomaticBuild && !this.rebuildTask && this.isInterruptedGraphStartup()
      && (this.indexBacklogReasons.has("startup:stale-snapshot") || this.index.hasInterruptedRenamePreview?.())
      && !this.index.isOnDemandMode()) {
      const index = this.index;
      const receipt: StartupJoinReceipt = {outcome: "inactive", waits: 0, handoffs: 0, elapsedMs: 0};
      this.initialIndexJoin = receipt;
      if (!index.hasActiveSourcePreparation() && !index.hasQueuedRestartRetry()) receipt.outcome = "inactive";
      else if (!index.hasRejectedStructuralPreview() && !index.hasInterruptedRenamePreview()) receipt.outcome = "preview";
      else if (index.isWaitingForNativeResolution()) receipt.outcome = "native";
      else {
        await this.initialIndexAwaitActiveSources(index, receipt);
        if (this.unloading || this.index !== index || this.initialIndexComplete) return;
        if (index.hasPendingStructuralMaintenance()) await index.waitForStructuralMaintenance();
        // On iOS the last surface may have closed before there was a builder to cancel.
        if (this.unloading || this.index !== index || this.initialIndexComplete
          || Platform.isIosApp && !this.hasIndexMaintenanceDemand()) return;
      }
    }
    // Snapshot hydration can finish before source adoption. A metadata/create path removed by
    // native deletion leaves its patch reason beside startup work; that bookkeeping must not
    // bypass source ownership and pause inventory with a competing whole-vault builder. Keep an
    // exact reason inventory: unknown reasons and real structural events still require admission.
    // Preserve the backlog and completion state for the initial owner/recovery continuation.
    if (!force && !showNotice && !allowClosed && !this.initialIndexComplete && !this.index.isOnDemandMode()
      && this.index.hasSourceBackedStartup() && this.dirtyMarkdownPaths.size === 0
      && this.indexBacklogReasons.size > 0) {
      const startupReasons = new Set(["startup:no-snapshot", "startup:stale-snapshot",
        "startup:partial-restore-incomplete", "startup:post-initial-backlog", "startup:initial-index"]);
      const reasons = [...this.indexBacklogReasons];
      if (reasons.some(item => startupReasons.has(item)) && reasons.every(item => startupReasons.has(item)
        || item === "metadata:changed" || item === "vault:create-markdown"
        || item === "coalesced-backlog" || item === "interval" || item === "view-open" || item === "view-visible")) return;
    }
    const explicitlyRequested = showNotice;
    if ((!this.hasIndexMaintenanceDemand() || this.isBackgroundIndexingPaused()) && !allowClosed && !explicitlyRequested) {
      return;
    }

    if (this.rebuildTask) {
      // Do not invalidate an in-flight graph. Metadata events already mark indexDirty and will be
      // folded into one follow-up rebuild when the current snapshot has published.
      await this.rebuildTask;
      return;
    }

    const shouldSkip = !force && !showNotice && !this.indexDirty && this.index.size > 0;
    if (shouldSkip) {
      return;
    }

    if (force || showNotice) {
      this.indexDirty = true;
      this.indexDirtyRevision += 1;
      this.indexBacklogReasons.add(reason);
      this.notifyIndexStatus();
    }
    const startRevision = this.indexDirtyRevision;
    let automaticWarmFullBuild = false;

    const task = (async () => {
      // Ordinary edits are file-owned evidence changes. Patch those files directly rather than
      // rebuilding the vault. A path may disappear after its metadata notification was queued;
      // prune such paths before deciding whether an incremental patch must escalate.
      this.pruneMissingDirtyMarkdownPaths();
      if (this.initialIndexComplete && this.index.hasPhysicalBaseline()) {
        for (const path of this.dirtyMarkdownPaths) {
          const file = this.app.vault.getFileByPath(path);
          if (file?.extension === "md") this.index.insertCreatedFile(file);
        }
      }
      const structuralDirty = [...this.indexBacklogReasons].some((item) =>
        item !== "metadata:changed" && item !== "metadata:committed" && item !== "coalesced-backlog" && item !== "interval" &&
        item !== "vault:create-markdown" && item !== "startup:post-initial-backlog" && item !== "view-open" && item !== "view-visible",
      );
      if (this.index.isOnDemandMode()) {
        const ready = await this.index.refreshOnDemandGraph(this.startupGraphSeedPaths(), structuralDirty || force);
        if (this.unloading) return;
        if (ready && this.indexDirtyRevision === startRevision) {
          this.indexDirty = false;
          this.indexBacklogReasons.clear();
          this.dirtyMarkdownPaths.clear();
        }
        await this.refreshBookmarkedEntryPoints();
        return;
      }
      if (!force && !showNotice && this.index.size > 0 && !structuralDirty && this.dirtyMarkdownPaths.size === 0) {
        this.indexDirty = false;
        this.indexBacklogReasons.clear();
        // Earlier per-file receipts can drain a burst after its coordinator revision advanced.
        // Close that epoch through the existing source/maintenance fences, without replaying it.
        this.index.acknowledgeHostPresentation();
        // The task owner below reports status through bookmark refresh and final settlement.
        await this.refreshBookmarkedEntryPoints();
        return;
      }
      const canIncrementalPatch = !force && !showNotice && this.index.size > 0 && !structuralDirty &&
        this.dirtyMarkdownPaths.size > 0;
      if (canIncrementalPatch) {
        const paths = [...this.dirtyMarkdownPaths];
        this.index.noteBuildDecision("per-file-patch", [...this.indexBacklogReasons].sort().join("|") || reason, paths.length);
        const result = await this.index.patchMarkdownPaths(paths, {
          // Reactive catch-up is background work; current-view previews retain their own P1 lane.
          priority: INDEX_WORK_PRIORITY.background,
          /** Retire exactly the published source before another host event can re-add it.
           * A batch-wide revision check otherwise replays thousands of completed files whenever
           * an unrelated note changes. A later same-file event still adds its own pending work. */
          onCommitted: path => this.dirtyMarkdownPaths.delete(path),
        });
        if (this.unloading) return;
        if (result.outcome === "patched") {
          if (this.indexDirtyRevision === startRevision) {
            for (const path of paths) this.dirtyMarkdownPaths.delete(path);
          }
          if (this.indexDirtyRevision === startRevision && this.dirtyMarkdownPaths.size === 0) {
            this.indexDirty = false;
            this.indexBacklogReasons.clear();
            this.index.acknowledgeHostPresentation();
          }
          await this.refreshBookmarkedEntryPoints();
          return;
        }
        if (result.outcome === "cancelled") {
          // Cancellation is not a full-scan request. Per-file receipts already retired committed
          // paths; later native events re-add their own work independently of this batch.
          if (this.indexDirtyRevision === startRevision) {
            for (const path of paths) this.dirtyMarkdownPaths.delete(path);
            for (const path of result.pendingPaths) this.dirtyMarkdownPaths.add(path);
            if (result.pendingPaths.length === 0) {
              this.indexDirty = false;
              this.indexBacklogReasons.clear();
            } else {
              this.indexDirty = true;
            }
          } else {
            this.indexDirty = true;
          }
          return;
        }
        // Only a structural/unsupported patch result may fall through to the authoritative builder.
      }
      // Awaited patch/read work may outlive its demand. A hidden session without opted-in Eager
      // preparation cannot escalate to a full build; explicit and startup owners remain separate.
      if (!this.hasIndexMaintenanceDemand() && !allowClosed && !explicitlyRequested) {
        this.indexDirty = true;
        return;
      }
      if (showNotice) new Notice(this.translator("notice.rebuildingIndex"), 1200);
      const rebuiltIndex = this.index;
      automaticWarmFullBuild = !force && !showNotice && rebuiltIndex.isFullSnapshotHydrated();
      const startupRecovery = !force && !showNotice && this.isInterruptedGraphStartup();
      // A visibility check cannot take the full compiler while the interrupted preview's source
      // owner is preparing it. Keep per-file work and the initial owner's explicit fallback.
      if (startupRecovery && !allowClosed && rebuiltIndex.hasSourceBackedStartup() && rebuiltIndex.hasPendingSourceAuthority()) return;
      if (automaticWarmFullBuild && this.isAutomaticBuildRetryBlocked(rebuiltIndex)) return;
      if (startupRecovery && this.isStartupGraphRetryDeferred(rebuiltIndex)) return;
      const sourceReady = (automaticWarmFullBuild || startupRecovery) && rebuiltIndex.hasReusableSourceInventory();
      const buildRevision = this.indexDirtyRevision;
      const startupTopology = startupRecovery ? rebuiltIndex.getHostStructuralRevision() : null;
      const warmTopology = automaticWarmFullBuild && !startupRecovery ? rebuiltIndex.getHostStructuralRevision?.() : undefined;
      const policyRevision = rebuiltIndex.getSemanticPolicyRevision?.();
      const reuseStartupSources = allowClosed && !showNotice && !force && !this.initialIndexComplete
        && this.index.hasReusableSourceInventory();
      const progressiveStartup = allowClosed && !showNotice && !force && !this.initialIndexComplete
        && !this.index.isFullSnapshotHydrated() && !reuseStartupSources;
      const backlog = [...this.indexBacklogReasons].sort();
      const diagnostics = {trigger: showNotice ? "manual" : reason, backlog,
        pendingMarkdown: this.dirtyMarkdownPaths.size, escalatedFromPatch: canIncrementalPatch};
      this.index.noteBuildDecision(progressiveStartup ? "cold-progressive" : "full-rebuild",
        backlog.join("|") || reason);
      const coveredCreateRevision = this.pendingCreateRevision;
      const initialWriter = !automaticWarmFullBuild && (progressiveStartup || reuseStartupSources || startupRecovery);
      const published = initialWriter
        ? await this.initialIndexBuild(rebuiltIndex, progressiveStartup ? "progressive" : reuseStartupSources ? "reuse" : "atomic", diagnostics)
        : await rebuiltIndex.rebuild({...(reuseStartupSources ? {retainSourceInventory: true} : {}),
          diagnostics, onCommitted: /** Retire the exact native receipt at publication. */ path => this.dirtyMarkdownPaths.delete(path)});
      if (this.unloading || this.index !== rebuiltIndex) return;
      if (!published) {
        if (automaticWarmFullBuild) {
          this.incompleteAutomaticBuild = !this.hasIndexMaintenanceDemand() ? null
            : {index: rebuiltIndex, revision: buildRevision, sourceReady, startupTopology, warmTopology, policyRevision};
        }
        this.indexDirty = true;
        if (reason !== "view-open" && reason !== "view-visible") this.indexBacklogReasons.add(reason);
        if (!this.isInterruptedGraphStartup() && allowClosed && this.indexDirtyRevision !== startRevision && this.hasIndexMaintenanceDemand() && this.rebuildTimer === null
          && (!automaticWarmFullBuild || !this.isAutomaticBuildRetryBlocked(rebuiltIndex))) {
          // A note saved while cold ingestion was awaiting work invalidates that source revision.
          // Retry after the current startup task releases its guard instead of leaving a partial
          // scene indefinitely until the user closes and reopens K-Plex.
          this.rebuildTimer = window.setTimeout(() => {
            this.rebuildTimer = null;
            void this.ensureInitialIndex();
          }, 1100);
        }
        return;
      }
      this.incompleteAutomaticBuild = null;

      if (rebuiltIndex.isFullSnapshotHydrated()) this.retireCoveredCreateReason(coveredCreateRevision);

      // A cancelled initial owner may already have released its task. A later complete fallback
      // publication must finish that startup too; partial/source-backed publications still belong
      // to their adopter. Newer edits retain their dirty backlog and ordinary catch-up checks.
      if (rebuiltIndex.isFullSnapshotHydrated() && !rebuiltIndex.hasSourceBackedStartup()) {
        this.initialIndexDeferred = null;
        this.initialIndexComplete = true;
        this.initialSourceIndexIncomplete = false;
      }

      // The authoritative build covered its startup reasons. New Markdown files created after
      // its file list was captured are now materialized and remain in the per-source patch backlog.
      for (const pendingReason of [...this.indexBacklogReasons]) {
        if (pendingReason.startsWith("startup:")) this.indexBacklogReasons.delete(pendingReason);
      }
      if (rebuiltIndex.isFullSnapshotHydrated()) this.retireCoveredMarkdownBacklog();
      for (const path of this.dirtyMarkdownPaths) {
        const file = this.app.vault.getFileByPath(path);
        if (file?.extension === "md") this.index.insertCreatedFile(file);
      }
      this.indexBacklogReasons.delete("vault:create-markdown");

      // Exact source receipts may cover observations delivered during compilation. A newer
      // source or independent reason remains queued; bookkeeping alone cannot reopen the vault.
      if (this.indexDirtyRevision === startRevision || !this.preRestoreUncoveredChanges
        && this.indexBacklogReasons.size === 0 && this.dirtyMarkdownPaths.size === 0) {
        this.indexDirty = false;
        this.indexBacklogReasons.clear();
        this.dirtyMarkdownPaths.clear();
      } else {
        this.indexDirty = true;
      }
      if (!this.indexDirty) {
        this.index.acknowledgeHostPresentation();
        if (this.initialIndexComplete) this.index.finishStartupSnapshot();
      }
      await this.refreshBookmarkedEntryPoints();
      if (showNotice) new Notice(this.translator("notice.indexedNodes", { count: this.index.size }), 1800);
    })();
    this.rebuildTask = task;
    this.notifyIndexStatus();
    try {
      await task;
    } finally {
      if (this.rebuildTask === task) this.rebuildTask = null;
      // The initial repair can finish in this coalesced owner after startup itself returned.
      // Discharge only coherent initial save debt; this method preserves later edit deadlines.
      if (!this.unloading && this.initialIndexComplete && !this.indexDirty && !this.index.isOnDemandMode()) this.index.finishStartupSnapshot();
      this.notifyIndexStatus();
    }


    if (this.isInterruptedGraphStartup()) {this.scheduleStartupGraphRetry(this.index);return;}
    if (!this.unloading && this.indexDirty && this.initialIndexComplete && this.hasIndexMaintenanceDemand()
      && !this.isBackgroundIndexingPaused() && this.rebuildTimer === null
      && (!automaticWarmFullBuild || !this.isAutomaticBuildRetryBlocked(this.index))) {
      this.rebuildTimer = window.setTimeout(() => {
        this.rebuildTimer = null;
        void this.rebuildIndex(false, false, "coalesced-backlog");
      }, 1100);
    }
  }

  /** A native canvas association selects its accepted center before a relationship command captures it. */
  private commandCentralPage(hostLeaf?: WorkspaceLeaf): GraphPage | null {
    if (this.openKplexViews <= 0) return null;
    const session = hostLeaf ? this.documentSession(hostLeaf) : null;
    const path = hostLeaf ? session?.centerPath : this.settings.lastActivePath;
    if (!path || session?.pendingFollow || session?.pendingUrl) return null;
    const page = this.index.get(path);
    if (!page || page.isFolder || page.isTag) return null;
    return page;
  }

  /** Assign an ephemeral window identity used only for action routing, never persisted settings. */
  actionWindowId(ownerWindow: Window | null | undefined = window.activeWindow ?? window): string {
    const owner = ownerWindow ?? window.activeWindow ?? window;
    let id = this.actionWindows.get(owner);
    if (!id) { id = `window-${++this.actionWindowSequence}`; this.actionWindows.set(owner, id); }
    return id;
  }

  /** Resolve only this recovery action against native pair ownership in the invoking window.
   * Explicit owners never fall through; checks read identities/capabilities without revealing,
   * releasing, opening a graph or consulting its center. Other actions retain their resolver. */
  private resolvePlexFoldAction(request: ActionRequest): SidecarFoldRoute {
    /** Project a captured host pair to finite portable identity, never a native leaf. */
    const resolved = (candidate: PlexFoldCandidate): SidecarFoldRoute => ({ state: "resolved",
      target: { id: candidate.token, windowId: this.actionWindowId(candidate.ownerWindow) } });
    /** An explicit surface/focused Plex cannot borrow another pair when it is ineligible. */
    const explicit = (host: WorkspaceLeaf): SidecarFoldRoute => {
      const candidate = this.readPlexFoldCandidate(host);
      if (!candidate) return { state: "unavailable", reasonKey: this.readPlexFoldUnavailableReason(host) };
      if (request.windowId !== undefined && request.windowId !== this.actionWindowId(candidate.ownerWindow)) return { state: "unavailable", reasonKey: "sidecar.foldUnavailable" };
      return resolved(candidate);
    };
    if (request.surfaceId !== undefined) {
      const owner = this.actionSurfaceHosts.get(request.surfaceId);
      return owner ? explicit(owner.leaf) : { state: "unavailable", reasonKey: "sidecar.foldUnavailable" };
    }
    // Native window hints can outlive a closed popout. It cannot invoke a new action; retain
    // this plugin's live main window rather than treating the retired document as an owner.
    const ownerWindow = window.activeWindow && !window.activeWindow.closed ? window.activeWindow : window;
    const windowId = this.actionWindowId(ownerWindow);
    if (request.windowId !== undefined && request.windowId !== windowId) return { state: "unavailable", reasonKey: "sidecar.foldUnavailable" };
    const focused = [...this.app.workspace.getLeavesOfType(KPLEX_VIEW_TYPE), ...this.app.workspace.getLeavesOfType(KPLEX_SIDEPANEL_VIEW_TYPE)]
      .find(/** Embedded native editors may be the active leaf while their containing Plex owns focus. */ leaf => leaf.view.containerEl.ownerDocument.defaultView === ownerWindow
        && leaf.view.containerEl.contains(ownerWindow.document.activeElement));
    if (focused) return explicit(focused);
    const active = this.app.workspace.getActiveViewOfType(ItemView)?.leaf;
    if (active && active.view.containerEl.ownerDocument.defaultView === ownerWindow
      && (active.view instanceof KplexView || active.view instanceof KplexSidepanelView)) return explicit(active);
    const candidates = this.readPlexFoldCandidates(ownerWindow);
    /** Ambiguity remains an explicit finite picker decision, never registration-order fallback. */
    const choose = (pairs: readonly PlexFoldCandidate[]): SidecarFoldRoute => pairs.length === 1 ? resolved(pairs[0])
      : pairs.length ? { state: "ambiguous", targets: pairs.map(/** Preserve each current native incarnation/window. */ pair => ({ id: pair.token, windowId })) }
        : { state: "unavailable", reasonKey: "sidecar.foldUnavailable" };
    const activeGroup = active?.view.containerEl.ownerDocument.defaultView === ownerWindow ? this.leafGroupElement(active) : null;
    const associated = activeGroup ? candidates.filter(/** Any native sibling identifies its participating group without acquiring it. */ pair => pair.hostGroup === activeGroup || pair.sidecarGroup === activeGroup) : [];
    if (associated.length) return choose(associated);
    const folded = candidates.filter(/** A sole hidden owner is the recovery preference from unrelated controls. */ pair => pair.folded);
    if (folded.length === 1) return resolved(folded[0]);
    const ranked = candidates.map(/** Reuse the existing explicit interaction ledger; checks do not record activity. */ pair => ({ pair,
      order: Math.max(0, ...[...this.actionSurfaceHosts].filter(/** Only this exact native owner contributes recency. */ ([, host]) => host.leaf === pair.hostLeaf)
        .map(/** Surface registration identities remain opaque and generation-scoped. */ ([id]) => this.actionManager.readInteractionOrder(id))) }));
    const newest = Math.max(0, ...ranked.map(/** Compare the shared ledger, not per-surface local counters. */ value => value.order));
    const recent = ranked.filter(/** Stale/absent registrations have zero weight and cannot choose arbitrarily. */ value => newest > 0 && value.order === newest);
    return recent.length === 1 ? resolved(recent[0].pair) : choose(candidates);
  }

  /** Reacquire only the captured native incarnation; stale acceptance cannot retarget another pair. */
  private plexFoldTargetCandidate(target: SidecarFoldTarget): PlexFoldCandidate | null {
    const hosts = new Set([...this.sidecarLeaves.keys(), ...this.collapsedPlexHosts.keys()]);
    for (const host of hosts) {
      const candidate = this.readPlexFoldCandidate(host);
      if (candidate?.token === target.id && this.actionWindowId(candidate.ownerWindow) === target.windowId
        && this.isPlexFoldCandidateCurrent(candidate)) return candidate;
    }
    return null;
  }

  /** Perform one exact pair transition; native focus/reveal fences remain in the fold owner. */
  private async applyPlexFoldTarget(target: SidecarFoldTarget): Promise<ActionOutcome> {
    const candidate = this.plexFoldTargetCandidate(target);
    if (!candidate) return { status: "cancelled" };
    for (const [id, owner] of this.actionSurfaceHosts) if (owner.leaf === candidate.hostLeaf) this.actionManager.recordInteraction(id);
    return await this.togglePlexFold(candidate) ? { status: "completed" }
      : { status: "unavailable", reasonKey: this.readPlexFoldUnavailableReason(candidate.hostLeaf) };
  }

  /** Execute captured routing or open the existing native picker. Cancelling changes no native pair. */
  private executePlexFoldAction(context: ActionContext): ActionOutcome | Promise<ActionOutcome> {
    const route = context.sidecarFold;
    if (!route) return { status: "unavailable", reasonKey: "sidecar.foldUnavailable" };
    if (route.state === "resolved") return this.applyPlexFoldTarget(route.target);
    const sessionId = `sidecar-fold-${++this.actionInvocationSequence}`;
    const items = route.targets.map(/** Read only native titles for a bounded captured list, never note contents or graph pages. */ (target, index) => {
      const candidate = this.plexFoldTargetCandidate(target);
      return { label: this.translator("sidecar.foldPairLabel", { number: index + 1 }),
        detail: candidate?.sidecarLeaf.view.getDisplayText(), disabled: !candidate, value: target };
    });
    const picker = new ActionTargetPicker(this.app, items, this.translator("sidecar.chooseFoldPair"),
      /** Choice validates its captured token; never dispatch a newly resolved generic command. */ target => {
        void this.applyPlexFoldTarget(target).catch(/** Native picker callbacks share the established localized failure treatment. */ error => {
          this.supportEvents.record("action-failed", { category: "action" });
          console.error("K-Plex action failed", error); new Notice(this.translator("actions.failed"));
        });
      }, /** Release only this native picker/session on selection, Escape, teardown or unload. */ () => {
        this.actionDialogs.delete(picker); this.actionManager.closeSession(sessionId);
      });
    this.actionDialogs.set(picker, context.surfaceId === undefined ? {} : { surfaceId: context.surfaceId, generation: context.generation });
    picker.open();
    return { status: "opened", sessionId };
  }

  /** Associate a React generation with its leaf/document; release its menu without retiring another owner or successor. */
  registerActionSurfaceHost(id: string, generation: number, leaf: WorkspaceLeaf): () => void {
    const registration = { generation, leaf };
    const ownerDocument = leaf.view.containerEl.ownerDocument;
    this.actionSurfaceHosts.set(id, registration);
    this.supportEvents.record("view-created", { category: "view" });
    return /** Release only this owning React generation's native association. */ () => {
      if (this.actionSurfaceHosts.get(id) === registration) {
        if ((this.activeKplexMenuLeaf === leaf && this.activeKplexMenuDocument === ownerDocument)
          || (this.justClosedKplexMenu?.leaf === leaf && this.justClosedKplexMenu.document === ownerDocument)) {
          this.dismissKplexMenu();
        }
        this.actionSurfaceHosts.delete(id);
        this.supportEvents.record("view-closed", { category: "view" });
      }
      for (const [dialog, owner] of this.actionDialogs) {
        if (owner.surfaceId === id && owner.generation === generation) dialog.close();
      }
    };
  }

  /** Find the native host selected by the action resolver without choosing an unrelated view. */
  actionHostLeaf(id?: string): WorkspaceLeaf | undefined {
    return id ? this.actionSurfaceHosts.get(id)?.leaf : undefined;
  }

  /** Resolve only this live native incarnation. An explicit stale owner never falls back elsewhere. */
  private documentSession(hostLeaf?: WorkspaceLeaf): KplexDocumentSession | null {
    if (!hostLeaf || this.unloading || !this.leafIsAttached(hostLeaf)) return null;
    const view = hostLeaf.view;
    if (!(view instanceof KplexView || view instanceof KplexSidepanelView) || !view.documentSession || view.documentSession.disposed) return null;
    return view.documentSession;
  }

  /** Seed legacy companion intent once, only for a single old workspace with one eligible Plex. */
  private seedLegacyDocumentSession(host: WorkspaceLeaf, session: KplexDocumentSession): void {
    if (session.restored || this.legacyDocumentSessionClaimed || !this.startupInitializing) return;
    const hosts = [...this.app.workspace.getLeavesOfType(KPLEX_VIEW_TYPE), ...this.app.workspace.getLeavesOfType(KPLEX_SIDEPANEL_VIEW_TYPE)];
    if (hosts.length !== 1 || hosts[0] !== host) return;
    this.legacyDocumentSessionClaimed = true;
    if (!this.settings.sidecarOpen) return;
    Object.assign(session.preferences, {documentSyncMode: "pinned", sidecarOpen: true,
      sidecarPosition: this.settings.sidecarPosition, sidecarLastFilePath: this.settings.sidecarLastFilePath, sidecarLastUrl: this.settings.sidecarLastUrl});
  }

  /** Read this view's companion preference; settings remain defaults for future sessions. */
  getDocumentSidecarPosition(host: WorkspaceLeaf): SidecarPosition {return this.documentSession(host)?.preferences.sidecarPosition ?? this.settings.sidecarPosition;}

  /** Reuse the native finite picker only when sync commands have no unambiguous originating surface. */
  private chooseDocumentActionSurface(request: ActionRequest, checking: boolean): boolean {
    if (!["document.sync-from-center", "center.sync-from-document", "center.focus-active-note"].includes(request.id) || request.surfaceId) return false;
    const candidates = [...this.actionSurfaceHosts].filter(/** Availability is a bounded snapshot/lookup check, never a source read or focus operation. */ ([id, owner]) =>
      this.documentSession(owner.leaf) && this.actionManager.check({...request, surfaceId: id}).state !== "disabled");
    if (!candidates.length) return false;
    if (checking) return true;
    const sessionId = `document-owner-${++this.actionInvocationSequence}`;
    const items = candidates.map(/** Capture this exact surface generation and its displayed center before opening the picker. */ ([id, owner]) => {
      const node = this.actionManager.readSnapshot(id)?.center, page = node ? resolveActionPage(this.index, node) : null;
      return {label: page ? this.index.titleFor(page) : owner.leaf.view.getDisplayText(), detail: node?.path,
        value: {id, generation: owner.generation, node: node ? {...node} : null}};
    });
    const picker = new ActionTargetPicker(this.app, items, this.translator("actions.ambiguous-surface"),
      /** A closed/replaced chosen surface cancels; another Plex is never a substitute. */ selected => {
        if (!this.isActionSurfaceCurrent(selected.id, selected.generation)) return;
        void this.actionManager.dispatch({...request, surfaceId: selected.id,
          ...(request.id === "document.sync-from-center" && selected.node ? {target: {kind: "explicit", node: selected.node}} : {})});
      }, /** Retire only this picker, independently of any accepted native operation. */ () => {this.actionDialogs.delete(picker);this.actionManager.closeSession(sessionId);});
    this.actionDialogs.set(picker, {});picker.open();return true;
  }

  /** Fence delayed UI completion against close or migration while retaining a captured origin. */
  isActionSurfaceCurrent(id: string, generation: number): boolean {
    return !this.unloading && this.actionSurfaceHosts.get(id)?.generation === generation
      && this.actionManager.readSnapshot(id)?.mounted === true;
  }

  /** Subscribe presentation only; action preference changes never notify the semantic index. */
  subscribeActionPreferences(listener: () => void): () => void {
    this.actionPreferenceListeners.add(listener);
    return /** Release exactly this subscriber on surface/settings teardown. */ () => { this.actionPreferenceListeners.delete(listener); };
  }

  /** Report actual native registration independently of the persisted desired publication choice. */
  isActionPublished(id: ActionId): boolean {
    const command = ACTION_BY_ID.get(id)?.command;
    return Boolean(command && this.actionPublisher?.registeredIds().includes(command.id));
  }

  /** Establish the single file reconciliation owner without replaying startup, imports or workspace restoration. */
  private initializeSettingsReconciliation(raw: unknown): void {
    this.settingsReconciliation = new SettingsReconciliation(raw,
      this.settingsSnapshotForPersistence(this.settings.actionPreferencesFuture ?? this.settings.actionPreferences), {
        read: /** Plugin.loadData follows the host's actual config/plugin location. */ () => this.loadData() as Promise<unknown>,
        normalize: /** A missing/torn file cannot become a pristine defaults snapshot. */ incoming => {
          assertExternalSettingsRecord(incoming);
          const next = migrateAndMergeSettings(structuredClone(incoming));
          const actions = migrateActionPreferences(incoming, readObsidianPresentationEnvironment().keyConvention);
          next.actionPreferences = actions.preferences;
          this.externalSettingsReceived = true;
          this.externalSettingsFailureNotified = false;
          return this.settingsSnapshotForPersistence(next.actionPreferencesFuture ?? next.actionPreferences, next);
        },
        install: /** Publication is synchronous; graph/native refresh is deliberately outside the disk queue. */ snapshot => this.installExternalSettings(snapshot),
        schedule: /** Coalesce receipts on the existing queue without recursively submitting a local write. */ () => this.queueExternalSettingsAdoption(),
        failed: /** Report no payloads or paths; later valid notifications can recover. */ () => this.reportExternalSettingsFailure(),
        conflict: /** Event saves can report a refused local intent without an unhandled rejection. */ () => {
          const error = new Error(this.translator("settingsSync.conflict")); error.name = "SettingsConflictError"; return error;
        },
        canvasEntries: /** Only an installed schema can declare independently owned collection entries. */ (id, field) =>
          (this.viewSettingsRegistry ?? builtInCanvasViewSettings).definition(id)?.configuration?.fields[field]?.entries === true,
        wait: /** Release bounded retry tasks explicitly on unload as well as normal timeout. */ ms => new Promise(resolve => {
          const timers = this.externalSettingsRetryTimers ??= new Map();
          const timer = window.setTimeout(/** A completed retry no longer retains its owning plugin. */ () => {timers.delete(timer); resolve();}, ms);
          timers.set(timer, resolve);
        }),
      });
    if (this.externalSettingsPending) {this.externalSettingsPending = false; this.settingsReconciliation.notice();}
  }

  /** Obsidian 1.5.7+ delivers configuration-file replacements here, outside normal Vault modify events. */
  onExternalSettingsChange(): void {
    if (this.unloading) return;
    if (!this.settingsReconciliation) {this.externalSettingsPending = true; return;}
    this.settingsReconciliation.notice();
  }

  /** Serialize adoption with writes while leaving potentially slow presentation preparation outside that queue. */
  private queueExternalSettingsAdoption(): void {
    if (this.unloading || this.externalSettingsQueued || !this.settingsReconciliation) return;
    this.externalSettingsQueued = true;
    const result = this.settingsWriteQueue.then(/** This is a read/adopt job, not a call to any save path. */ () => this.settingsReconciliation?.prepare(false));
    this.settingsWriteQueue = result.then(/** Release the coalescing lease after synchronous settings publication. */ () => {this.externalSettingsQueued = false;},
      /** An invalid receipt does not poison later local writes or valid notifications. */ () => {this.externalSettingsQueued = false; this.reportExternalSettingsFailure();});
  }

  /** Bound user feedback to one persistent failure episode; no settings values enter diagnostics. */
  private reportExternalSettingsFailure(): void {
    if (this.unloading || this.externalSettingsFailureNotified) return;
    this.externalSettingsFailureNotified = true;
    new Notice(this.translator("settingsSync.loadFailed"));
  }

  /** Install coherent own-settings data and invalidate only relevant open editor owners, including same-ID replacements. */
  private installExternalSettings(snapshot: SettingsSnapshot): void {
    if (this.unloading) return;
    const previous = this.settings, next = migrateAndMergeSettings(snapshot);
    const actions = migrateActionPreferences(snapshot, readObsidianPresentationEnvironment().keyConvention);
    next.actionPreferences = actions.preferences;
    const changed = Object.keys({...previous, ...next}).filter(/** Compare JSON meaning without whole-file timestamps or permanent hash suppression. */ key =>
      !appearanceThemes.themeValuesEqual(Reflect.get(previous, key), Reflect.get(next, key)));
    const appearanceChanged = previous.appearanceThemes?.selectedId !== next.appearanceThemes?.selectedId
      || STYLE_SETTINGS_KEYS.some(/** Inactive preset renames do not retire a dirty active editor. */ key => !appearanceThemes.themeValuesEqual(previous[key], next[key]))
      || !appearanceThemes.themeValuesEqual(previous.appearanceThemesFuture, next.appearanceThemesFuture);
    const before = captureSettingsPolicy(previous), effects = classifySettingsChange(before, captureSettingsPolicy(next));
    this.settings = next;
    if (this.index && (changed.includes("neverIndexPaths") || changed.includes("skipObsidianExcludedFiles"))) void this.replaceIndexPathPolicy(next.neverIndexPaths, false);
    const localVideoPreferenceChanged = this.localVideoThumbnails?.syncPreference();
    this.refreshPeriodicPins();
    this.savedSettingsPolicy = captureSettingsPolicy(next);
    this.actionPreferenceUnsupportedVersion = actions.unsupportedVersion;
    this.actionPreferenceMigrationSkipped = actions.skippedDefaults;
    this.actionPreferenceMigrationIssueCount = actions.issues.length;
    this.externalSettingsFailureNotified = false;
    if (appearanceChanged) this.appearanceThemeActivation++;
    let refreshPending = false;
    /** A failed native subscriber cannot prevent other accepted-settings consumers from converging. */
    const notify = (listeners: Iterable<() => void>): void => {
      for (const listener of [...listeners]) try {listener();} catch {refreshPending = true;}
    };
    if (appearanceChanged || changed.includes("appearanceThemes")) notify(this.appearanceThemeListeners);
    if (changed.includes("graphLenses")) for (const listener of [...this.graphLensListeners]) try {listener(next.graphLenses);} catch {refreshPending = true;}
    if (changed.includes("actionPreferences") || changed.includes("actionPreferencesFuture")) {
      try {if (this.actionPublisher?.sync(next.actionPreferences).failures.length) refreshPending = true;} catch {refreshPending = true;}
      notify(this.actionPreferenceListeners);
    }
    const metadataOnly = changed.every(/** These have dedicated subscribers; they need no general page or scene replacement. */ key => ["appearanceThemes", "actionPreferences", "actionPreferencesFuture"].includes(key));
    if (!metadataOnly) try {this.settingsTab?.update();} catch {refreshPending = true;}
    if (this.index && effects.nodeVisuals) this.index.invalidateNodeVisuals();
    if (this.index && (localVideoPreferenceChanged || changed.includes("allowRemoteNodeImages"))) this.index.notifyPresentation();
    if (this.index && effects.semanticInvalidation) this.index.invalidateSemanticPolicy();
    this.externalSettingsNeedsSemantic ||= effects.semanticInvalidation;
    const generation = ++this.externalSettingsRefresh;
    // Starting a promise here never holds the disk queue for graph/source or native view work.
    void Promise.resolve().then(/** Current views keep their center/editor/camera; subscriptions publish only effective settings. */ async () => {
      if (this.unloading || this.pathPolicyChanging || generation !== this.externalSettingsRefresh || !this.index) return;
      if (effects.render) await this.index.refreshPresentationSettings();
      if (this.unloading || generation !== this.externalSettingsRefresh) return;
      if (this.externalSettingsNeedsSemantic) {
        this.externalSettingsNeedsSemantic = false;
        try {await this.index.refreshSemanticSettings();} catch (error) {this.externalSettingsNeedsSemantic = true; throw error;}
      } else if (!effects.render && !metadataOnly && !localVideoPreferenceChanged) this.index.notifyPresentation();
      if (refreshPending) new Notice(this.translator("settingsSync.refreshPending"));
    }).catch(/** Settings are already adopted; a failed refresh is not permission to roll back or resave them. */ () => {
      if (!this.unloading) new Notice(this.translator("settingsSync.refreshPending"));
    });
  }

  /** Expose only a domain epoch for existing editor/control lifetimes, never the persistence baseline. */
  receivedSettingsRevision(domain: string): number | undefined {
    const owner = this.settingsReconciliation;
    return owner ? viewConfigurationOwnerDomains(domain).reduce((sum, key) => sum + owner.revision(key), 0) : undefined;
  }

  /** Existing recorders capture their opening remote owner while keeping drafts out of live state. */
  receivedSettingsOwner(domain: string): () => boolean {
    const owners = viewConfigurationOwnerDomains(domain).map(key => this.settingsReconciliation?.owner(key) ?? (() => !this.unloading));
    return () => owners.every(current => current());
  }

  /** Read only one registered view's validated effective settings; unavailable extensions stay inert. */
  readCanvasViewConfiguration(id: string): PlexViewConfiguration {
    const definition = (this.viewSettingsRegistry ?? builtInCanvasViewSettings).definition(id);
    return definition ? readViewConfiguration(definition, this.settings.canvasViewSettings) : {status: "unavailable", reason: "unsupported"};
  }

  /** Keep the published scalar API on the same scoped queue; no view writes data.json directly. */
  async updateCanvasViewSetting(id: string, field: string, value: unknown): Promise<void> {
    return this.updateCanvasViewConfiguration(id, {field}, {kind: "set", value});
  }

  /** Submit one detached field/path operation. Sibling preset edits rebase on the latest queue
   * state; stale same-entry remote epochs or an optional stale opening leaf reject safely. */
  async updateCanvasViewConfiguration(id: string, address: ViewConfigurationAddress, edit: ViewConfigurationEdit,
    expected?: ViewConfigurationExpected, isCurrent: () => boolean = () => true): Promise<void> {
    const definition = (this.viewSettingsRegistry ?? builtInCanvasViewSettings).definition(id);
    if (!definition || !edit || !["set", "remove"].includes(edit.kind)) throw new Error(this.translator("view.settingsUnavailable"));
    const submitted = {field: address.field, ...(address.path ? {path: [...address.path]} : {})};
    const operation: ViewConfigurationEdit = edit.kind === "set" ? {kind: "set", value: configurationJson(edit.value)} : {kind: "remove"};
    const opening: ViewConfigurationExpected | undefined = expected ? {present: expected.present,
      ...(expected.value !== undefined ? {value: configurationJson(expected.value)} : {})} : undefined;
    await this.commitCanvasViewConfiguration(id, viewConfigurationUpdateDomain(definition, submitted),
      /** Pure updates preserve other namespaces and unknown fields on each fresh accepted map. */ (stored, validateOpening) =>
        editViewConfigurationAt(definition, stored, submitted, operation, validateOpening ? opening : undefined), isCurrent);
  }

  /** Explicit reset retains all unknown fields and other views; its scope is one address or the
   * named view's known schema defaults, never vault properties or another preset namespace. */
  async resetCanvasViewConfiguration(id: string, address?: ViewConfigurationAddress): Promise<void> {
    const definition = (this.viewSettingsRegistry ?? builtInCanvasViewSettings).definition(id);
    if (!definition) throw new Error(this.translator("view.settingsUnavailable"));
    const submitted = address ? {field: address.field, ...(address.path ? {path: [...address.path]} : {})} : undefined;
    await this.commitCanvasViewConfiguration(id, submitted ? viewConfigurationUpdateDomain(definition, submitted) : `canvasViewSettings:${id}`,
      /** Reset is a pure explicit operation; future/failed payloads refuse destructive downgrade. */ stored => resetViewConfiguration(definition, stored, submitted));
  }

  /** Persist a successful schema upgrade through the existing writer. Failed/future migration
   * leaves the original payload untouched and exposes the existing actionable Settings failure. */
  async migrateCanvasViewConfiguration(id: string): Promise<void> {
    const definition = (this.viewSettingsRegistry ?? builtInCanvasViewSettings).definition(id);
    if (!definition) throw new Error(this.translator("view.settingsUnavailable"));
    await this.commitCanvasViewConfiguration(id, `canvasViewSettings:${id}`, stored => {
      const result = migrateViewConfiguration(definition, stored);
      if (result.status === "unavailable") throw new Error(this.translator("view.settingsUnavailable"));
      return result.settings;
    });
  }

  /** The sole view-settings effect: serialized rebase/disk commit, then live installation and
   * presentation refresh. No session/navigation/source/index mutation is granted to a view. */
  private async commitCanvasViewConfiguration(id: string, domain: string,
    apply: (stored: unknown, validateOpening: boolean) => Record<string, unknown>, isCurrent: () => boolean = () => true): Promise<void> {
    const registry = this.viewSettingsRegistry ?? builtInCanvasViewSettings, definition = registry.definition(id);
    const current = this.receivedSettingsOwner(domain);
    let changed = false;
    await this.enqueueSettingsWrite(async () => {
      if (this.unloading || !isCurrent() || !current() || !definition || (this.viewSettingsRegistry ?? builtInCanvasViewSettings).definition(id) !== definition)
        throw new Error(this.translator("settingsSync.conflict"));
      const source = this.settingsForWrite(), canvasViewSettings = apply(source.canvasViewSettings, true);
      registry.validatePaletteReferences(definition, source.canvasViewSettings, canvasViewSettings, source.colorPreferences.palette);
      if (appearanceThemes.themeValuesEqual(source.canvasViewSettings, canvasViewSettings)) return;
      const next = {...source, canvasViewSettings};
      await this.writeSettingsSnapshot(this.settingsSnapshotForPersistence(source.actionPreferencesFuture ?? source.actionPreferences, next));
      if (this.unloading) return;
      this.settings.canvasViewSettings = apply(this.settings.canvasViewSettings, false);
      const policy = captureSettingsPolicy(this.settings);
      this.savedSettingsPolicy = {values: {...(this.savedSettingsPolicy ?? policy).values, canvasViewSettings: policy.values.canvasViewSettings}};
      changed = true;
    });
    if (!changed || this.unloading || !this.index) return;
    await this.refreshSavedSettings(false, true);
  }

  /** Read a transaction's accepted base plus only its submitted imperative roots, excluding later queued controls. */
  private settingsForWrite(intent = this.settingsWriteContext?.intent): KplexSettings {
    if (!intent || !this.settingsReconciliation) return this.settings;
    const next = migrateAndMergeSettings(this.settingsReconciliation.view(intent));
    // Imperative compatibility controls have not yet recorded their root edits into the selected
    // theme. Preserve those finite inputs for updateStyleSettings to make that pair coherent.
    for (const edit of intent.edits) if (STYLE_SETTINGS_KEYS.some(/** Only appearance roots need pre-recording projection precedence. */ key => key === edit.key))
      Object.assign(next, {[edit.key]: appearanceThemes.copyThemeValue(edit.after)});
    return next;
  }

  /** Every settings save route uses the existing writer, now with one shared rebase and conflict boundary. */
  private async writeSettingsSnapshot(snapshot: SettingsSnapshot, startupMigration = false): Promise<void> {
    const context = this.settingsWriteContext;
    if (context && this.settingsReconciliation) await this.settingsReconciliation.commit(context.intent, context.before, snapshot,
      /** Plugin.saveData remains the sole actual file writer. */ next => this.saveData(next), startupMigration);
    else await this.saveData(snapshot);
  }

  /**
   * Commit only the requested ontology field against its opening value and remote owner. No draft
   * enters live settings or semantic invalidation before durable storage. Other local fields merge
   * at the existing queue boundary; already accepted saves may finish after their native row closes.
   */
  async updateOntologyField(field: EditableHierarchyKey, value: readonly string[], expected: readonly string[], current: () => boolean): Promise<StyleCommitResult> {
    const submitted=[...value],opening=[...expected];
    try {return await this.updateOntologyConfiguration(/** Revalidate only this textarea's opening field; unrelated saves remain mergeable. */ source=>{
      if(!appearanceThemes.themeValuesEqual(source.hierarchy[field],opening)){const error=new Error(this.translator('settings.ontology.conflict'));error.name='SettingsConflictError';throw error;}
      return editOntologyEntries(source,field,submitted);
    },current);}catch(error){
      if(error instanceof Error&&error.name==='SettingsConflictError'&&current()&&appearanceThemes.themeValuesEqual(this.settings.hierarchy[field],opening)){
        const unavailable=new Error(error.message);unavailable.name='SettingsStorageError';throw unavailable;
      }
      throw error;
    }
  }

  /** Both manual configuration and pair-aware modal edits share one queued, validated writer.
   * Compare effective policy separately from pairing; caption-only saves never invalidate semantics.
   * Failed storage publishes neither raw configuration nor presentation. Accepted storage survives dismissal. */
  private async updateOntologyConfiguration(edit:(source:KplexSettings)=>KplexSettings['hierarchy'],current:()=>boolean,describe?:(source:KplexSettings)=>OntologyDescriptions):Promise<StyleCommitResult> {
    let persisted=false,changed=false,semantic=false,descriptionsOnly=false;
    try {await this.enqueueSettingsWrite(/** Prepare against latest accepted settings, including concurrent partner assignments. */ async()=>{
      if(this.unloading||!current()){const error=new Error(this.translator('settings.ontology.conflict'));error.name='SettingsConflictError';throw error;}
      const source=this.settingsForWrite(),hierarchy=edit(source),ontologyDescriptions=describe?.(source)??source.ontologyDescriptions,next={...source,hierarchy,ontologyDescriptions};
      ontologyConfiguration(next);
      const hierarchyChanged=!appearanceThemes.themeValuesEqual(source.hierarchy,hierarchy),descriptionChanged=!appearanceThemes.themeValuesEqual(source.ontologyDescriptions,ontologyDescriptions);
      if(!hierarchyChanged&&!descriptionChanged)return;
      descriptionsOnly=!hierarchyChanged&&descriptionChanged;
      const before=captureSettingsPolicy(source),policy=captureSettingsPolicy(next),effects=classifySettingsChange(before,policy);
      await this.writeSettingsSnapshot(this.settingsSnapshotForPersistence(source.actionPreferencesFuture??source.actionPreferences,next));persisted=true;
      if(this.unloading)return;
      const groups=ONTOLOGY_GROUPS.filter(/** Publish this edit's finite role changes without dropping a later unrelated imperative draft. */ group=>!appearanceThemes.themeValuesEqual(source.hierarchy[group],hierarchy[group]));
      if(appearanceThemes.themeValuesEqual(this.settings.ontologyDescriptions,source.ontologyDescriptions)&&groups.every(/** A pair is one atomic edit; a later draft on either affected role retains ownership. */ group=>appearanceThemes.themeValuesEqual(this.settings.hierarchy[group],source.hierarchy[group]))){
        const live={...this.settings.hierarchy};for(const group of groups)live[group]=hierarchy[group];
        ontologyConfiguration({...this.settings,hierarchy:live});this.settings.hierarchy=live;this.settings.ontologyDescriptions=ontologyDescriptions;
      }
      const values={...(this.savedSettingsPolicy??captureSettingsPolicy(this.settings)).values};
      for(const key of effects.changedKeys)values[key]=policy.values[key];this.savedSettingsPolicy={values};
      semantic=effects.semanticInvalidation;changed=effects.render||descriptionChanged;
      if(semantic)this.index?.invalidateSemanticPolicy();
    });}catch(error){if(!persisted)throw error instanceof Error?error:new Error(String(error));console.error('K-Plex saved ontology publication failed',error);return {refreshPending:true};}
    if(this.unloading||!changed||!this.index)return {refreshPending:false};
    // Authored wording is vocabulary presentation only: do not enter graph/source refresh owners.
    if(descriptionsOnly){try{this.index.notifyPresentation();return {refreshPending:false};}catch(error){console.error('K-Plex saved ontology description publication failed',error);return {refreshPending:true};}}
    return this.refreshSavedSettings(semantic);
  }

  /** Serialize valid workflow preferences including overlaps; failed storage never installs a draft or touches indexing. */
  updateActionPreferences(next: ActionPreferencesV1): Promise<void> {
    const owner = this.settingsReconciliation?.owner("actionPreferences");
    const convention = readObsidianPresentationEnvironment(window.activeWindow ?? window).keyConvention;
    const validated = sanitizeActionPreferences(next, false, convention, true);
    // Explicit edits retain both local assignments and inherited defaults. Migration-only safety
    // must never silently rewrite this draft; the runtime compiler rejects ambiguous dispatch.
    if (this.settings.actionPreferencesFuture !== undefined) return Promise.reject(new Error(this.translator("actions.newerPreferences")));
    if (validated.issues.length) return Promise.reject(new Error(this.translator("actions.invalidPreferences")));
    const compiled = compileActionBindings(validated.preferences, convention);
    if (compiled.issues.length) return Promise.reject(new Error(this.translator("actions.invalidPreferences")));
    const draft = validated.preferences;
    /** Apply only the last committed state; queued updates retain submission order. */
    const apply = async (): Promise<void> => {
      if (this.unloading) throw new Error(this.translator("actions.surface-unavailable"));
      await this.enqueueSettingsWrite(/** Commit preference memory before releasing the common persistence queue. */ async () => {
        if (owner && !owner()) throw new Error(this.translator("settingsSync.conflict"));
        await this.writeSettingsSnapshot(this.settingsSnapshotForPersistence(draft, this.settingsForWrite()));
        if (!this.unloading) this.settings.actionPreferences = draft;
      });
      if (this.unloading) return;
      if (!owner || owner()) {
        this.actionPreferenceMigrationSkipped = [];
        this.actionPreferenceMigrationIssueCount = 0;
      }
      const publication = this.actionPublisher?.sync(this.settings.actionPreferences);
      for (const listener of this.actionPreferenceListeners) listener();
      if (publication?.failures.length) {
        console.error("K-Plex action publication failed", publication.failures);
        throw new Error(this.translator("actions.publicationFailed"));
      }
    };
    const result = this.actionPreferenceQueue.then(apply);
    this.actionPreferenceQueue = result.catch(/** A failed draft does not poison later explicit retries. */ () => undefined);
    return result;
  }

  /** Finish durable saves through one optional refresh lease. Result-owning dialogs retain their feedback; void saves request host recovery only for actual rejection, including after the short UI wait. */
  private refreshSavedSettings(semantic: boolean, notifyFailure = false): Promise<StyleCommitResult> {
    this.savedSettingsRefresh ??= new SavedSettingsRefresh(/** Existing index owners retain atomic publication and source/demand fences. */ async (needsSemantic, current) => {
      if (this.unloading || !current()) return;
      await this.index.refreshPresentationSettings();
      if (needsSemantic && !this.unloading && current()) await this.index.refreshSemanticSettings();
    }, /** Only an actual refresh rejection warrants recovery feedback; normal coalescing/timeouts are successful durable saves. */ () => {
      if (!this.unloading) new Notice(this.translator("settings.savedRefreshPending"));
    });
    return this.savedSettingsRefresh.request(semantic, notifyFailure);
  }

  /** Queue settings disk writes without allowing an older pending save to overwrite new actions. */
  private enqueueSettingsWrite(write: () => Promise<void>): Promise<void> {
    const owner = this.settingsReconciliation;
    const intent = owner?.capture(this.settingsSnapshotForPersistence(this.settings.actionPreferencesFuture ?? this.settings.actionPreferences));
    const result = this.settingsWriteQueue.then(/** Reconcile before preparing an unstarted local snapshot, not behind a stale backlog. */ async () => {
      if (!owner || !intent) return write();
      try {
        try {await owner.prepare();} catch (error) {
          if (error instanceof Error && error.name === "SettingsConflictError") throw error;
          const unavailable = new Error(this.translator("settingsSync.loadFailed")); unavailable.name = "SettingsConflictError"; throw unavailable;
        }
        owner.assertCurrent(intent);
        const source = this.settingsForWrite(intent);
        this.settingsWriteContext = {intent, before: this.settingsSnapshotForPersistence(source.actionPreferencesFuture ?? source.actionPreferences, source)};
        await write();
      } finally {this.settingsWriteContext = undefined; owner.finish(intent);}
    });
    this.settingsWriteQueue = result.catch(/** The caller reports its failure; subsequent saves remain possible. */ () => undefined);
    return result;
  }

  /** Omit runtime recovery markers while retaining the actual future schema in its original field. */
  private settingsSnapshotForPersistence(actionPreferences: unknown, source: KplexSettings = this.settings): Record<string, unknown> {
    const { actionPreferencesFuture: _runtimeFuture, colorPreferencesFuture: _runtimeColorFuture, graphLensesColorFuture: _runtimeLensColorFuture, appearanceThemesFuture: _runtimeThemesFuture, ...settings } = source;
    return { ...settings, actionPreferences, ...(source.appearanceThemesFuture !== undefined ? {appearanceThemes: source.appearanceThemesFuture} : {}), ...(source.graphLensesColorFuture !== undefined ? {graphLenses: source.graphLensesColorFuture} : {}), colorPreferences: source.colorPreferencesFuture !== undefined
      ? source.colorPreferencesFuture : source.colorPreferences };
  }

  /** Observe submitted configuration before queueing, then persist it at the existing boundary.
   * Local A-to-B-to-A preference saves must retire previously issued completion results even
   * when no canvas or external API read occurs between them. Future schemas remain verbatim. */
  private persistSettingsSnapshot(startupMigration = false): Promise<void> {
    this.publicApiOwner?.configurationSubmitted();
    return this.enqueueSettingsWrite(/** Only this submitted workflow intent crosses the shared boundary. */ () => {
      if (startupMigration && this.externalSettingsReceived) {
        this.settings.kplexInitialized = this.settingsForWrite({edits: [], versions: new Map()}).kplexInitialized;
        return Promise.resolve();
      }
      const source = this.settingsForWrite();
      return this.writeSettingsSnapshot(this.settingsSnapshotForPersistence(source.actionPreferencesFuture ?? source.actionPreferences, source), startupMigration);
    });
  }

  /** Capture the selected identity plus activation epoch; A→B→A never revives an old draft. */
  captureAppearanceOwner(): appearanceThemes.AppearanceOwner {
    return {themeId: this.settings.appearanceThemes?.selectedId, activation: this.appearanceThemeActivation ?? 0};
  }

  /** Submission and queue entry both require the exact opening activation; accepted disk writes complete normally. */
  isAppearanceOwnerCurrent(owner: appearanceThemes.AppearanceOwner): boolean {
    return !this.unloading && owner.themeId === this.settings.appearanceThemes?.selectedId && owner.activation === (this.appearanceThemeActivation ?? 0);
  }

  /** Theme metadata has its own existing-lifetime notification, without pretending graph data changed. */
  subscribeAppearanceThemes(listener: () => void): () => void {
    (this.appearanceThemeListeners ??= new Set()).add(listener);
    return /** Release only this native/React lifetime's subscription. */ () => {this.appearanceThemeListeners.delete(listener);};
  }

  /** Native shells retain their opening theme draft and expose explicit discard after another activation. */
  bindAppearanceEditor(editor: StyleEditorModal, owner: appearanceThemes.AppearanceOwner): void {
    const name = this.settings.appearanceThemes?.themes.find(/** Resolve only the opening identity's display name. */ theme => theme.id === owner.themeId)?.name ?? this.appearanceThemeNames().user;
    editor.bindThemeOwner(/** A selected-ID match alone cannot revive A→B→A. */ () => this.isAppearanceOwnerCurrent(owner),
      /** The editor releases this subscription with its existing native lifetime. */ changed => this.subscribeAppearanceThemes(changed), name,
      this.settings.appearanceThemesFuture !== undefined ? this.translator("themes.unavailable") : undefined);
  }

  /** Supply localized initial preset/copy names; stored display names remain user data after creation. */
  private appearanceThemeNames(): appearanceThemes.ThemeNames {
    return {default: this.translator("themes.defaultName"), user: this.translator("themes.userName"),
      nativeBase: this.translator("themes.nativeBaseName"), custom: this.translator("themes.customName")};
  }

  /** Explicit selection/metadata intents reuse the same appearance writer and opening-owner fence. */
  updateAppearanceThemes(action: appearanceThemes.AppearanceThemeAction, owner = this.captureAppearanceOwner()): Promise<StyleCommitResult> {
    return this.updateStyleSettings(/** Library metadata/activation is prepared by its finite intent, not a second draft writer. */ () => {}, owner, {themeAction: action});
  }

  /** A fresh stable identity and detached current/factory copy become active only after durable success. */
  createAppearanceTheme(name: string, fromDefaults: boolean, owner = this.captureAppearanceOwner()): Promise<StyleCommitResult> {
    return this.updateAppearanceThemes({kind: "create", id: window.crypto.randomUUID(), name, fromDefaults}, owner);
  }

  /** Reset only the selected editable theme's sources; factory edits otherwise use normal copy-on-write. */
  resetAppearanceThemeColors(scope: appearanceThemes.ColorResetScope, owner = this.captureAppearanceOwner()): Promise<StyleCommitResult> {
    return this.updateStyleSettings(/** Preserve all non-color records and palette definitions at the serialized boundary. */ draft => {
      if (this.settings.appearanceThemes?.selectedId === appearanceThemes.DEFAULT_THEME_ID) throw new Error("Default theme cannot be reset");
      appearanceThemes.resetAppearanceColors(draft, scope);
    }, owner);
  }

  /** Legacy appearance and ontology are imported over latest settings and synchronized with the selected theme atomically. */
  importLegacyAppearance(raw: unknown, owner = this.captureAppearanceOwner()): Promise<StyleCommitResult> {
    return this.updateStyleSettings(/** The allowlisted importer supplies this operation's appearance. */ () => {}, owner, {legacyImport: raw});
  }

  /**
   * Commit appearance/library and their effective root projection through the existing disk queue.
   * Every edit starts from latest fields and its opening activation. Metadata-only operations never
   * refresh the graph. A successful factory change creates one private custom theme; failed writes
   * publish neither colors nor library. Accepted writes survive UI retirement and refresh failure.
   */
  async updateStyleSettings(edit: (draft: StyleSettingsDraft) => void, owner = this.captureAppearanceOwner(), options: StyleCommitOptions = {}): Promise<StyleCommitResult> {
    if (!this.isAppearanceOwnerCurrent(owner)) throw new Error("Appearance editor belongs to an earlier theme activation");
    let persisted = false, refresh = false, semantic = false, refreshPending = false, detailsChanged = false;
    try { await this.enqueueSettingsWrite(/** Prepare only when this operation owns the existing settings disk queue. */ async () => {
      if (options.initializeThemes && this.externalSettingsReceived) return;
      if (!this.isAppearanceOwnerCurrent(owner)) throw new Error("Appearance editor belongs to an earlier theme activation");
      const source = this.settingsForWrite();
      const review = options.reviewedConfiguration;
      if (review && (!review.current() || !matchesConfigurationPatch(this.readPublicConfiguration(source), review.plan.before)))
        throw new PublicApiError("STALE_REVISION", "Reviewed configuration changed before storage");
      const viewEdit = options.canvasViewEdit, viewDefinition = viewEdit && (this.viewSettingsRegistry ?? builtInCanvasViewSettings).definition(viewEdit.id);
      const details = options.nodePropertiesEdit, detailsType = details && nodePropertyType(details.type), previousType = details && nodePropertyType(details.previousType ?? details.type);
      if (details && (!detailsType || !previousType || !validNodeProperties(details.rows) || details.rows.length > 0 && detailsType.length > 128
        || JSON.stringify(nodePropertyRows(source.noteTypeProperties, previousType)) !== JSON.stringify(details.opening)
        || previousType !== detailsType && nodePropertyRows(source.noteTypeProperties, detailsType).length > 0)) throw new Error(this.translator("nodeProperties.changed"));
      if (viewEdit && (!viewDefinition || !viewEdit.current())) throw new Error(this.translator("settingsSync.conflict"));
      if (source.appearanceThemesFuture !== undefined && !options.initializeThemes && !review) throw new Error("Newer appearance themes are read-only");
      const importing = "legacyImport" in options && !(options.initializeThemes && this.externalSettingsReceived);
      const working = importing ? importExcaliBrainGraphSettings(options.legacyImport, source) : source;
      const before = captureSettingsPolicy(source);
      const draft = structuredClone(Object.fromEntries(STYLE_SETTINGS_KEYS.map(
        /** Preserve the full finite appearance inventory, including optional root absence. */ key => [key, working[key]],
      ))) as StyleSettingsDraft;
      edit(draft);
      const tagEdit = options.tagRename;
      const renamedTags = tagEdit?.update ? tagRenameSettings(source, tagEdit.field, tagEdit.from, tagEdit.to) : {};
      for (const key of ["tagNodeStyles", "tagStyleList", "graphLenses"] as const) {
        if (renamedTags[key]) Object.assign(draft, {[key]: renamedTags[key]});
      }
      if (review) for (const key of STYLE_SETTINGS_KEYS) {
        if (Object.prototype.hasOwnProperty.call(review.plan.after, key)) Object.assign(draft, {[key]: review.plan.after[key]});
      }
      let library = renamedTags.appearanceThemes ?? source.appearanceThemes;
      let initializedExistingAppearance = options.initializeThemes?.existing ?? false;
      let adoptedNativeBase = false;
      if (options.initializeThemes && !library && source.appearanceThemesFuture === undefined && source.colorPreferencesFuture === undefined && source.graphLensesColorFuture === undefined
        && appearanceThemes.canCaptureThemeAppearance(draft)) {
        const changedBeforeInitialization = !appearanceThemes.themeValuesEqual(appearanceThemes.captureThemeAppearance(draft), appearanceThemes.captureThemeAppearance(DEFAULT_SETTINGS));
        initializedExistingAppearance ||= changedBeforeInitialization;
        library = appearanceThemes.createAppearanceThemes(draft, DEFAULT_SETTINGS, initializedExistingAppearance, this.appearanceThemeNames(), options.initializeThemes.notifyMigration ?? options.initializeThemes.existing);
      }
      if (options.initializeThemes?.adoptNativeBase && library && source.appearanceThemesFuture === undefined && source.colorPreferencesFuture === undefined && source.graphLensesColorFuture === undefined) {
        const upgraded = appearanceThemes.adoptNativeBaseOnUpgrade(library, draft, initializedExistingAppearance, this.appearanceThemeNames(), options.initializeThemes.notifyMigration ?? options.initializeThemes.existing);
        adoptedNativeBase = upgraded !== library && initializedExistingAppearance;
        library = upgraded;
        if (adoptedNativeBase) {
          const selected = upgraded.themes.find(/** Apply only the prepared upgrade selection. */ theme => theme.id === upgraded.selectedId);
          if (!selected) throw new Error("Selected theme no longer exists");
          appearanceThemes.applyThemeAppearance(draft, selected.appearance);
        }
      }
      if (review) {
        if (Object.prototype.hasOwnProperty.call(review.plan.after, "appearanceThemes")) library = review.plan.after.appearanceThemes;
      } else if (options.themeAction) {
        if (!library) throw new Error("Appearance themes are unavailable");
        library = appearanceThemes.editAppearanceThemeLibrary(library, options.themeAction);
        if (library.selectedId !== source.appearanceThemes?.selectedId) {
          const selected = library.themes.find(/** Apply only this explicit activation's stable identity. */ theme => theme.id === library?.selectedId);
          if (!selected) throw new Error("Selected theme no longer exists");
          appearanceThemes.applyThemeAppearance(draft, selected.appearance);
        }
      } else if (library && !options.initializeThemes) {
        if (!appearanceThemes.canCaptureThemeAppearance(draft)) throw new Error("Unsupported appearance cannot be stored as a theme");
        library = appearanceThemes.recordThemeAppearance(library, appearanceThemes.captureThemeAppearance(draft),
          library.selectedId === appearanceThemes.DEFAULT_THEME_ID ? window.crypto.randomUUID() : "", this.appearanceThemeNames().custom);
      }
      const next = {...working};
      for (const key of STYLE_SETTINGS_KEYS) Object.assign(next, {[key]: draft[key]});
      const reviewedRoots = review ? CONFIGURATION_ROOTS.filter(key => key !== "appearanceThemes" &&
        !STYLE_SETTINGS_KEYS.some(style => style === key) && Object.prototype.hasOwnProperty.call(review.plan.after, key)) : [];
      for (const key of reviewedRoots) Object.assign(next, {[key]: review?.plan.after[key]});
      if (details && detailsType && previousType) {
        const rows = details.rows.map(row => ({field: row.field.trim(), visible: row.visible}));
        // Opening and saving an unchanged appearance must not invent an empty defaults record.
        if (JSON.stringify(rows) !== JSON.stringify(nodePropertyRows(source.noteTypeProperties, previousType))
          || previousType !== detailsType && Object.prototype.hasOwnProperty.call(source.noteTypeProperties, previousType)) {
          const configuration = {...source.noteTypeProperties};if (previousType !== detailsType) delete configuration[previousType];
          Object.defineProperty(configuration, detailsType, {value: rows, enumerable: true, configurable: true, writable: true});next.noteTypeProperties = configuration;
        }
      }
      if (viewEdit && viewDefinition) {
        next.canvasViewSettings = editViewConfigurationAt(viewDefinition, source.canvasViewSettings, viewEdit.address, {kind: "set", value: viewEdit.value}, viewEdit.expected);
        (this.viewSettingsRegistry ?? builtInCanvasViewSettings).validatePaletteReferences(viewDefinition, source.canvasViewSettings, next.canvasViewSettings, draft.colorPreferences.palette);
      }
      if (library) next.appearanceThemes = library;
      if (renamedTags.noteTypeProperties) next.noteTypeProperties = renamedTags.noteTypeProperties;
      if (tagEdit?.rememberMerge) next.confirmTagMerge = false;
      if (tagEdit?.policy) next.tagRenameSettingsPolicy = tagEdit.policy;
      if (options.initializeThemes) next.kplexInitialized = true;
      const policy = captureSettingsPolicy(next), effects = classifySettingsChange(before, policy);
      detailsChanged = effects.changedKeys.includes("noteTypeProperties");
      const libraryChanged = !appearanceThemes.themeValuesEqual(source.appearanceThemes, library);
      if (effects.changedKeys.includes("graphLenses") && source.graphLensesColorFuture !== undefined) throw new Error("Newer lens colors are read-only");
      if (effects.changedKeys.includes("colorPreferences")) {
        if (source.colorPreferencesFuture !== undefined) throw new Error("Newer color preferences are read-only");
        if (migrateColorPreferences(draft.colorPreferences).future !== undefined || cyclicSemanticColorSlots(draft.colorPreferences).length) throw new Error("Invalid color preferences");
      }
      // Only legacy import can own non-appearance fields here. Capture their individual before
      // values so another live workflow control cannot be overwritten after storage awaits.
      const importedFields = importing ? Object.keys(working).filter(/** The importer retains local library/workflow data; only actual changed roots need publication. */ key =>
        !STYLE_SETTINGS_KEYS.some(/** Appearance roots are published by their existing field-level fence. */ field => field === key)
        && key !== "appearanceThemes" && key !== "appearanceThemesFuture" && !appearanceThemes.themeValuesEqual(Reflect.get(source, key), Reflect.get(working, key)))
        .map(/** Detach only a changed imported root's comparison token. */ key => ({key, before: appearanceThemes.copyThemeValue(Reflect.get(source, key) as unknown), after: Reflect.get(working, key) as unknown})) : [];
      if (!options.persistExistingChanges && (library || options.initializeThemes) && !effects.changedKeys.length && !libraryChanged && !importedFields.length && !reviewedRoots.length && next.kplexInitialized === source.kplexInitialized
        && next.confirmTagMerge === source.confirmTagMerge && next.tagRenameSettingsPolicy === source.tagRenameSettingsPolicy) return;
      await this.writeSettingsSnapshot(this.settingsSnapshotForPersistence(source.actionPreferencesFuture ?? source.actionPreferences, next));
      persisted = true;
      if (this.unloading) return;
      const current = captureSettingsPolicy(this.settings), values = {...(this.savedSettingsPolicy ?? current).values};
      if ((details || renamedTags.noteTypeProperties) && current.values.noteTypeProperties === before.values.noteTypeProperties) this.settings.noteTypeProperties = next.noteTypeProperties;
      if (tagEdit?.rememberMerge && this.settings.confirmTagMerge === source.confirmTagMerge) this.settings.confirmTagMerge = next.confirmTagMerge;
      if (tagEdit?.policy && this.settings.tagRenameSettingsPolicy === source.tagRenameSettingsPolicy) this.settings.tagRenameSettingsPolicy = next.tagRenameSettingsPolicy;
      for (const key of STYLE_SETTINGS_KEYS) {
        if (!effects.changedKeys.includes(key) || current.values[key] !== before.values[key]) continue;
        Object.assign(this.settings, {[key]: draft[key]});
      }
      // Keep structural ontology roots together. Preserve unrelated later imperative edits
      // without withholding an accepted change to a disjoint root.
      const ontologyRoots = reviewedRoots.filter(key => key === "hierarchy" || key === "ontologyDescriptions" || key === "ontologyPairingVersion");
      const ontologyCurrent = ontologyRoots.every(key => appearanceThemes.themeValuesEqual(this.settings[key], source[key]));
      for (const key of reviewedRoots) if (ontologyRoots.some(field => field === key) ? ontologyCurrent
        : appearanceThemes.themeValuesEqual(this.settings[key], source[key])) Object.assign(this.settings, {[key]: next[key]});
      if (viewEdit && viewDefinition) this.settings.canvasViewSettings = editViewConfigurationAt(viewDefinition, this.settings.canvasViewSettings,
        viewEdit.address, {kind: "set", value: viewEdit.value});
      for (const field of importedFields) if (appearanceThemes.themeValuesEqual(Reflect.get(this.settings, field.key), field.before)) Object.assign(this.settings, {[field.key]: field.after});
      for (const key of effects.changedKeys) if (current.values[key] === before.values[key]) values[key] = policy.values[key];
      // Compatibility callers already published their live fields. Record the exact queued disk
      // snapshot only after storage succeeds; a failed write must remain dirty for any next save.
      this.savedSettingsPolicy = options.persistExistingChanges ? policy : {values};
      if (options.initializeThemes) this.settings.kplexInitialized = true;
      if (libraryChanged && (library || review)) {
        const previous = source.appearanceThemes?.selectedId;
        this.settings.appearanceThemes = library;
        if (previous !== library?.selectedId) this.appearanceThemeActivation = (this.appearanceThemeActivation ?? 0) + 1;
        // Snapshot listeners: native page replacement may synchronously release/re-register rows.
        for (const listener of [...(this.appearanceThemeListeners ?? [])]) try {listener();} catch (error) {console.error("K-Plex saved theme notification failed", error); refreshPending = true;}
        if (library && previous === appearanceThemes.DEFAULT_THEME_ID && library.selectedId !== previous && !options.themeAction && !options.initializeThemes && !review) {
          const selected = library.themes.find(/** Name the new committed custom theme, never a stale editor label. */ theme => theme.id === library.selectedId);
          try {new Notice(this.translator("themes.customSaved", {name: selected?.name ?? this.appearanceThemeNames().custom}));}
          catch (error) {console.error("K-Plex custom theme notice failed", error); refreshPending = true;}
        }
      }
      if (effects.changedKeys.includes("graphLenses")) for (const listener of [...(this.graphLensListeners ?? [])]) try {listener(this.settings.graphLenses);} catch (error) {console.error("K-Plex saved lens notification failed", error); refreshPending = true;}
      if (review) try {
        this.settingsTab?.update();
        if (reviewedRoots.includes("pinnedNodes")) this.refreshPeriodicPins();
        if (!effects.render && (reviewedRoots.includes("pinnedNodes") || reviewedRoots.includes("ontologyDescriptions"))) this.index.notifyPresentation();
      } catch (error) {console.error("K-Plex saved configuration notification failed", error);refreshPending = true;}
      semantic = effects.semanticInvalidation;
      if (semantic) this.index.invalidateSemanticPolicy();
      refresh = effects.changedKeys.length > 0 && !options.initializeThemes;
    }); } catch (error) {
      if (!persisted) throw error instanceof Error ? error : new Error(String(error));
      console.error("K-Plex saved style publication failed", error); return {refreshPending: true};
    }
    if (options.initializeThemes?.adoptNativeBase && options.initializeThemes.notifyMigration !== false) {
      try {this.showAppearanceMigrationNotification();}
      catch (error) {console.error("K-Plex native base migration notification failed", error); refreshPending = true;}
    }
    if (!this.unloading && detailsChanged) try {this.index.notifyPresentation();} catch (error) {console.error("K-Plex saved node details refresh failed", error);refreshPending = true;}
    if (this.unloading || !refresh) return {refreshPending};
    const completion = await this.refreshSavedSettings(semantic);
    return {refreshPending: refreshPending || completion.refreshPending};
  }

  /** Admit a reviewed configuration through the native writer and its incoming-settings fence. */
  applyPublicConfiguration(plan: ConfigurationPlan, current: () => boolean): Promise<StyleCommitResult> {
    const owner = this.captureAppearanceOwner();
    return this.updateStyleSettings(() => {}, owner, {reviewedConfiguration: {plan, current}});
  }

  /** Supply only the declared settings roots to the portable planner and compare-and-swap guard. */
  readPublicConfiguration(source = this.settings): ConfigurationState {
    const projection = Object.fromEntries(CONFIGURATION_ROOTS.map(key => [key, source[key]]));
    const {appearanceThemesFuture, colorPreferencesFuture, graphLensesColorFuture} = source;
    return {...projection, appearanceThemesFuture, colorPreferencesFuture, graphLensesColorFuture} as ConfigurationState;
  }

  /** Use the installed appearance editor's factory-fork naming rule. */
  publicConfigurationThemeFork(): {id: string; name: string} {
    return {id: window.crypto.randomUUID(), name: this.appearanceThemeNames().custom};
  }

  /** Explain committed native-base adoption once, including an earlier undismissed brief notice.
   * Dismissal uses the existing metadata queue; teardown preserves pending acknowledgment and
   * a failed write leaves it eligible next startup. The modal never blocks the startup/disk queue. */
  private showAppearanceMigrationNotification(): void {
    const library = this.settings.appearanceThemes;
    if (this.unloading || this.appearanceMigrationDialog || !library?.migrationNotice || library.nativeBaseMigration !== 1
      || this.settings.appearanceThemesFuture !== undefined || this.settings.colorPreferencesFuture !== undefined
      || this.settings.graphLensesColorFuture !== undefined) return;
    const dialog = new NotificationModal(this.app, this.translator("themes.nativeBaseTitle"),
      this.translator("themes.nativeBaseAdopted"), this.translator("common.done"),
      /** Close releases the exact native owner before queuing acknowledgment; accepted writes survive UI retirement. */ () => {
        this.actionDialogs.delete(dialog);
        this.appearanceMigrationDialog = null;
        if (this.unloading) return;
        void this.updateAppearanceThemes({kind: "dismiss-migration"}).catch(/** Keep a failed acknowledgment pending without hiding storage failure. */ error => {
          console.error("K-Plex migration acknowledgment failed", error);
          if (!this.unloading) new Notice(this.translator("styles.operation.notSaved"));
        });
      });
    this.appearanceMigrationDialog = dialog;
    this.actionDialogs.set(dialog, {});
    try {dialog.open();} catch (error) {
      this.actionDialogs.delete(dialog);
      this.appearanceMigrationDialog = null;
      throw error;
    }
  }

  /** Navigate to the declarative shortcut page, including when optional commands are unpublished. */
  openActionSettings(): boolean {
    return this.openSettingsPage(this.translator("actions.settingsTitle"));
  }

  /** Navigate to the deletion preference and its stable row anchor without changing settings or approving deletion. */
  openDeleteCleanupSettings(): void {
    if (this.openSettingsPage(this.translator("settings.ui.plex.behavior"))) this.settingsTab?.focusSetting(
      this.translator("settings.deletion.removeOntologyLinks"), "kplex-remove-ontology-links-on-delete");
  }

  /** Open the actual Hidden-fields control without creating a field or approving a note write. */
  openHiddenOntologySettings(): void {
    if (this.openSettingsPage(this.translator("settings.ui.ontology"))) this.settingsTab?.openOntologyManager('hidden');
  }

  /** Reuse native page-path navigation with the existing owning-tab fallback for settings cross-links. */
  openCanvasViewSettings(id: string, target?: string): boolean {
    const definition = this.viewSettingsRegistry.definition(id);
    if (!definition) return false;
    const opened = this.openSettingsPage(this.translator("settings.ui.plex.behavior"), viewLabel(definition.labelKey, this.translator));
    return opened && (target === undefined || !!this.settingsTab?.openCanvasViewManager(id, target));
  }

  /** Navigate an appearance source to its existing native editor, preserving the invoking document. */
  openElementStyleSource(source: Exclude<ElementStyleSource, {kind: "lens"}>, scope: HTMLElement, previewPath?: string): boolean {
    if (!scope.isConnected || !this.registerSettingsTab()) return false;
    if (source.kind === "standard") return this.openStandardStyleSettings(source.key);
    return this.settingsTab?.openElementStyleSource(source, scope, previewPath) ?? false;
  }

  /** Keep a tag node's new style draft in the same window and settings owner as its other style actions. */
  openTagStyleEditor(tag: string, scope: HTMLElement, previewPath: string): boolean {
    return scope.isConnected && this.registerSettingsTab()
      && (this.settingsTab?.openTagStyleEditor(tag, scope, previewPath) ?? false);
  }

  /** Standard source colors already have exact declarative pages; retain native page controls. */
  private openStandardStyleSettings(key: StandardStyleKey): boolean {
    return this.openSettingsPage(this.translator("settings.ui.visual.styling"), this.translator("colors.colorsPage"),
      this.translator("colors.standardColors"), this.translator(`colors.standard.${key}`));
  }

  /** Reuse native page-path navigation with the existing owning-tab fallback for settings cross-links. */
  private openSettingsPage(...pageNames: string[]): boolean {
    if (!this.registerSettingsTab()) return false;
    if (navigatePluginSettings(this.app, this.manifest.id, pageNames)) return true;
    this.openSettings();
    return pageNames.every(/** Traverse the exact localized native page path only after explicit navigation refusal. */ name => this.settingsTab?.openSettingsPage(name) ?? false);
  }

  /** Reveal only the chosen native surface and wait for its current action registration. */
  async revealActionSurface(id: string): Promise<boolean> {
    const host = this.actionSurfaceHosts.get(id);
    if (!host || this.unloading) return false;
    this.restorePlexFoldBeforeReveal(host.leaf);
    await this.app.workspace.revealLeaf(host.leaf);
    const view = host.leaf.view;
    if (view instanceof KplexView || view instanceof KplexSidepanelView) await view.waitUntilReady();
    return this.isActionSurfaceCurrent(id, host.generation);
  }

  /** Keep the optional host settings bridge isolated; never inspect or rewrite native hotkey data. */
  openHotkeySettings(): void {
    type SettingsController = { open?: () => void; openTabById?: (id: string) => void };
    const controller = (this.app as unknown as { setting?: SettingsController }).setting;
    if (controller?.open && controller.openTabById) { controller.open(); controller.openTabById("hotkeys"); return; }
    new Notice(this.translator("actions.hostHotkeyGuidance"));
  }

  /** Assemble narrow existing operations and publish stable command metadata once per lifetime. */
  private initializeActions(): void {
    const implementations: ActionImplementations = {};
    const enabled: Availability = { state: "enabled" };
    /** Reacquire one captured reference; this check performs no source acquisition. */
    const pageFor = (context: ActionContext): GraphPage | null => context.target.kind === "node"
      ? resolveActionPage(this.index, context.target.node) : null;
    /** Attach an existing operation without moving its behavior into catalog metadata. */
    const operation = (id: ActionId, execute: (context: ActionContext) => ActionOutcome | Promise<ActionOutcome>,
      availability: (context: ActionContext) => Availability = () => enabled,
    ): void => { implementations[id] = { availability, execute }; };
    /** Wrap a non-writing legacy host operation with one completion/error owner. */
    const completed = (run: () => void | Promise<unknown>): (() => Promise<ActionOutcome>) =>
      async () => { await run(); return { status: "completed" }; };
    operation("surface.open-tab", completed(() => this.activateView("leaf")),
      /** Explicit tab opening remains separate from the phone's generic sidebar default. */ () => isGraphTabCommandAvailable(readObsidianPresentationEnvironment(window.activeWindow ?? window)) ? enabled : { state: "disabled", reasonKey: "actions.deviceUnavailable" });
    operation("surface.new-tab", async context => {
      await this.createPlexTab(context.request.id === "surface.new-tab" ? context.request.args?.placement : undefined, this.actionHostLeaf(context.surfaceId));
      return {status: "completed"};
    },
      /** Adjacent tab groups retain the existing desktop/tablet policy. */ () => isGraphSplitCommandAvailable(readObsidianPresentationEnvironment(window.activeWindow ?? window)) ? enabled : { state: "disabled", reasonKey: "actions.deviceUnavailable" });
    operation("surface.open-popout", completed(() => this.activateViewInPopout()),
      /** Phone/tablet surfaces do not publish an available desktop popout operation. */ () => isPopoutCommandAvailable(readObsidianPresentationEnvironment(window.activeWindow ?? window)) ? enabled : { state: "disabled", reasonKey: "actions.deviceUnavailable" });
    operation("surface.open-sidepanel", completed(() => this.activateSidepanel()));
    operation("index.rebuild", completed(() => this.rebuildIndex(true)));
    operation("index.copy-diagnostics", completed(() => this.copyIndexDiagnostics()));
    operation("note-type.review", completed(() => {this.openNoteTypeReview();}));
    operation("view.settings.open", completed(() => this.openSettings()));
    /** Retain the publication command's existing desktop capability. */
    const desktopPublication = (): boolean => readObsidianPresentationEnvironment().device === "desktop";
    operation("view.publish.open", completed(() => this.openPublishModal()),
      () => desktopPublication() ? enabled : {state: "disabled", reasonKey: "actions.deviceUnavailable"});
    operation("view.sidecar.collapse-plex", /** All surfaces use the graph-independent host toggle and captured pair. */ context => this.executePlexFoldAction(context),
      /** A pure ambiguous check advertises the existing picker without opening it. */ context => context.sidecarFold?.state === "ambiguous"
        ? { state: "preparable", reasonKey: "sidecar.chooseFoldPair" } : context.sidecarFold ? enabled : { state: "disabled", reasonKey: "sidecar.foldUnavailable" });
    operation("support.report-bug", /** Alternate palette/command route remains usable when Zen hides the toolbar. */ context => {
      const origin = this.actionHostLeaf(context.surfaceId)?.view.containerEl;
      this.reportBug(origin, context.surfaceId);
      return { status: "completed" };
    });
    operation("actions.configure", /** Native Settings owns the page lifetime; navigation creates no detached dialog session. */ () => this.openActionSettings()
      ? { status: "completed" } : { status: "unavailable", reasonKey: "actions.unavailable" });
    operation("search.focus", /** Legacy fallback covers readiness before a surface port is registered. */ context => {
      return this.requestSearchFocus(this.actionHostLeaf(context.surfaceId)) ? { status: "completed" }
        : { status: "unavailable", reasonKey: "actions.surface-unavailable" };
    }, /** No composer, focus or scanning during command checking. */ () => this.searchTargetLeaf() ? enabled : { state: "disabled", reasonKey: "actions.surface-unavailable" });
    operation("document.sync-from-center", /** Use the captured Plex center instead of the editor's note. */ async context => {
      const page = pageFor(context);
      if (!page) return { status: "unavailable", reasonKey: "actions.target-unavailable" };
      const host = this.actionHostLeaf(context.surfaceId);if (!host) return {status: "unavailable", reasonKey: "actions.surface-unavailable"};
      await this.syncMostRecentTabWithKplex(page, host); return { status: "completed" };
    });
    operation("center.sync-from-document", async context => {
      const host = this.actionHostLeaf(context.surfaceId);if (!host) return {status: "unavailable", reasonKey: "actions.surface-unavailable"};
      await this.syncKplexWithMostRecentTab(host);return {status: "completed"};
    });
    operation("center.focus-active-note", /** This explicitly document-oriented command preserves its distinct target policy and chosen Plex. */ async context => {
      const file = this.app.workspace.getActiveFile();
      if (!file) return { status: "unavailable", reasonKey: "actions.target-unavailable" };
      const host = this.actionHostLeaf(context.surfaceId);
      await this.focusInKplex(file.path, host); return { status: "completed" };
    }, /** Read the public active-file fact without transferring focus. */ () => this.app.workspace.getActiveFile() ? enabled : { state: "disabled", reasonKey: "actions.target-unavailable" });
    for (const [family, role] of [["center", "all"] as const, ...ACTION_RELATION_ROLES.flatMap(role => (["center", "selected"] as const).map(family => [family, role] as const))]) {
      operation(role === "all" ? "relationship.create-center.all" : `relationship.create-${family}.${role}`, /** Freeze resolved origin and transfer exclusivity to the existing composer. */ context => {
        const origin = pageFor(context);
        if (!origin) return { status: "unavailable", reasonKey: "actions.target-unavailable" };
        const sessionId = `composer-${++this.actionInvocationSequence}`;
        const hostLeaf = this.actionHostLeaf(context.surfaceId);
        const canEdit = this.captureCanvasEdit(hostLeaf);
        const genericSelection = role === "all" ? this.initialGenericRelationshipSelection() : undefined;
        const invocation: RelatedNoteInvocation = {
          initialRoleFilter: role === "all" ? "all" : undefined,
          initialOntology: genericSelection?.field,
          rememberGenericOntology: role === "all",
          continuation: context.request.args && "continuation" in context.request.args ? context.request.args.continuation : undefined,
          /** Closing/migrating a graph retires late navigation without changing committed disk work. */
          current: () => !this.unloading && canEdit() && (!context.surfaceId || context.generation === undefined
            || this.isActionSurfaceCurrent(context.surfaceId, context.generation)),
          /** Explicit follow returns to the same graph rather than an arbitrary active leaf. */
          focusGraph: () => { if (context.surfaceId) void this.actionManager.dispatch({ id: "graph.focus", source: "internal", surfaceId: context.surfaceId }); },
          /** Release the manager's modal session without deregistering the owning surface. */
          onClosed: () => { this.actionDialogs.delete(dialog); this.actionManager.closeSession(sessionId); },
        };
        const dialog = origin.isFolder
          ? new CreateFolderNoteModal(this, origin, hostLeaf, invocation)
          : new NewRelatedNoteModal(this, origin, genericSelection?.role ?? (role === "all" ? "child" : role), undefined, hostLeaf, undefined, invocation);
        this.actionDialogs.set(dialog, { surfaceId: context.surfaceId, generation: context.generation });
        try { dialog.open(); } catch (error) { dialog.close(); this.actionDialogs.delete(dialog); throw error; }
        return { status: "opened", sessionId };
      }, /** Native center commands still exclude folders; selected/local capability is explicit. */ context => {
        const origin = pageFor(context);
        return origin && !origin.isTag && (!origin.isFolder || role === "child" && (family === "selected" || context.request.source !== "obsidian-command"))
          ? enabled : { state: "disabled", reasonKey: "actions.target-unavailable" };
      });
    }
    const ontologyRoles = ["select", "parent", "child", "left", "right", "previous", "next", "hidden", "excluded"] as const;
    for (const role of ontologyRoles) operation(`ontology.assign.${role}`, /** Consume the supplied native editor, never a graph node or stale field string. */ async context => {
      const editor = context.target.kind === "editor-field" ? this.actionEditors.get(context.target.editorInvocationId) : undefined;
      const field = editor ? this.fieldAtEditorCursor(editor) : null;
      if (!field) return { status: "unavailable", reasonKey: "actions.editor-unavailable" };
      if (role === "select") {
        const sessionId = `ontology-${++this.actionInvocationSequence}`;
        const dialog = this.openAddToOntologyModal(field, undefined, /** Release only this native selector session. */ () => {
          if (dialog) this.actionDialogs.delete(dialog);
          this.actionManager.closeSession(sessionId);
        });
        if (!dialog) return { status: "unavailable", reasonKey: "actions.editor-unavailable" };
        this.actionDialogs.set(dialog, {});
        return { status: "opened", sessionId };
      }
      await this.assignFieldToOntology(field, role);
      return { status: "completed" };
    }, /** Checking cannot assign a field, save settings or open the selector. */ context => {
      const editor = context.target.kind === "editor-field" ? this.actionEditors.get(context.target.editorInvocationId) : undefined;
      return editor && this.fieldAtEditorCursor(editor) ? enabled : { state: "disabled", reasonKey: "actions.editor-unavailable" };
    });
    this.actionManager = new ActionManager({
      implementations,
      blocked: context => actionEditsCanvas(context) && context.surfaceId
        && this.isCanvasReadOnly(this.actionHostLeaf(context.surfaceId)) ? "vaultPolicy.writeBlocked" : null,
      captureExecution: context => actionEditsCanvas(context) && context.surfaceId
        ? this.captureCanvasEdit(this.actionHostLeaf(context.surfaceId)) : undefined,
      /** This recovery action has an explicit absence/ambiguity contract independent of generic surfaces. */
      resolveSidecarFold: request => this.resolvePlexFoldAction(request),
      /** Accepted pair identities expire on ownership, native generation or fold transitions. */
      validateSidecarFold: target => this.plexFoldTargetCandidate(target) !== null,
      /** Prefer actual owning graph/native view, including sidebar palette launches; shared-center commands retain their distinct target. */
      readCommandContext: request => {
        const owner = window.activeWindow ?? window;
        const active = this.app.workspace.getActiveViewOfType(KplexView)?.leaf
          ?? this.app.workspace.getActiveViewOfType(KplexSidepanelView)?.leaf;
        const recent = this.app.workspace.getMostRecentLeaf();
        const nativeDocument = this.app.workspace.getActiveViewOfType(FileView)?.leaf;
        const surfaces = [...this.actionSurfaceHosts].filter(([, value]) => value.leaf.view.containerEl.ownerDocument.defaultView === owner);
        // Native getMostRecentLeaf excludes left/right sidebars. Actual graph DOM focus outranks
        // an ancestor's native association; while a palette owns DOM focus, its active view remains.
        const associated = surfaces.find(/** A retired or hidden graph cannot override actual native ownership. */ ([id]) => {
          const snapshot = this.actionManager.readSnapshot(id);
          return snapshot?.mounted && snapshot.visible && snapshot.focusRegion === "graph";
        })?.[0]
          ?? surfaces.find(([, value]) => value.leaf === active)?.[0]
          ?? (nativeDocument ? surfaces.find(([, value]) => this.sidecarLeaves.get(value.leaf) === nativeDocument)?.[0] : undefined)
          ?? surfaces.find(([, value]) => value.leaf === recent)?.[0];
        // Reporting has no node target and must stay usable when the graph is not yet available.
        const shared = request.id === "support.report-bug" ? null : request.id.startsWith("relationship.create-center.")
          ? this.commandCentralPage(this.actionHostLeaf(associated))
          : this.index.get(this.settings.lastActivePath);
        return { sharedCenter: shared ? actionNodeRef(shared) : null,
          windowId: request.windowId ?? this.actionWindowId(owner), preferredSurfaceId: associated,
          focusRegion: associated ? (this.actionManager.readSnapshot(associated)?.commandFocusRegion ?? this.actionManager.readSnapshot(associated)?.focusRegion) : "external" };
      },
      /** Transient occurrences are revalidated by their owning surface, persisted pages by exact lookup. */
      validateNode: node => {
        if (node.kind === "section") return true;
        const canonical = resolveActionPage(this.index, node);
        if (canonical) return !canonical.file || this.app.vault.getFileByPath(canonical.file.path) === canonical.file;
        if (node.kind !== "url" && (node.kind !== "file" || !node.fileIdentity)) return false;
        const canvas = node.kind === "file" && this.app.vault.getFileByPath(node.path);
        if (canvas && canvas.extension.toLowerCase() === "canvas")
          return Boolean(resolveActionPage({get: id => this.index.getVaultSearchPage(id, canvas)}, node));
        const page = resolveActionPage({get: id => {
          // Cold documents can render exact captured native files before graph hydration.
          for (const leaf of this.app.workspace.getLeavesOfType(KPLEX_VIEW_TYPE).concat(this.app.workspace.getLeavesOfType(KPLEX_SIDEPANEL_VIEW_TYPE))) {
            const session = this.documentSession(leaf);
            if (session?.plexView.definition.id === ELASTIC_VIEW_ID && session.elastic?.hasMember(id)) return session.elastic.page(id);
          }
          return undefined;
        }}, node);
        return Boolean(page && (!page.file || this.app.vault.getFileByPath(page.file.path) === page.file));
      },
      /** Existing services own expected notices; unexpected thrown failures have one localized owner. */
      onError: error => {
        this.supportEvents.record("action-failed", { category: "action" });
        console.error("K-Plex action failed", error); new Notice(this.translator("actions.failed"));
      },
    });
    this.actionPublisher = createActionCommandPublisher({ host: this, manager: this.actionManager,
      supported: /** Preserve the native command registration policy across devices. */ id => id !== "view.publish.open" || desktopPublication(),
      ambiguousSurface: (request, checking) => this.chooseDocumentActionSurface(request, checking),
      /** Catalog strings cross into typed localization only through the checked assembly helper. */
      translate: key => translateActionText(this.translator, key),
      /** An editor token is an ephemeral host capability released after checking or execution. */
      makeRequest: (id, editor) => {
        if (!editor) return { id, source: "obsidian-command" };
        const token = `editor-${++this.actionInvocationSequence}`; this.actionEditors.set(token, editor);
        return { id, source: "obsidian-command", target: { kind: "editor-field", editorInvocationId: token } };
      },
      /** Never retain editor objects in preferences or after an invocation promise settles. */
      releaseRequest: request => { if (request.target?.kind === "editor-field") this.actionEditors.delete(request.target.editorInvocationId); },
    });
    const publication = this.actionPublisher.sync(this.settings.actionPreferences);
    if (publication.failures.length) { console.error("K-Plex action registration failed", publication.failures); new Notice(this.translator("actions.publicationFailed")); }
  }

  /**
   * Commit an explicit visibility choice through the existing disk queue. Rebase on
   * current settings, publish only after persistence and retain later imperative edits. Visibility
   * reads already consume live settings; the render-only notification cannot prepare native covers.
   */
  async setContentVisibility(scope: ContentVisibilityScope, enabled: boolean, selectedKey?: ContentVisibilityKey): Promise<boolean> {
    let changed = false;
    await this.enqueueSettingsWrite(/** Merge the finite patch without replacing unrelated or unknown settings. */ async () => {
      if (this.unloading) return;
      const source = this.settingsForWrite(), patch = contentVisibilityPatch(source, scope, enabled, selectedKey);
      const keys = Object.keys(patch) as ContentVisibilityKey[];
      if (!keys.length) return;
      const opening = new Map(keys.map(/** Retain later imperative changes to the same live controls. */ key => [key, this.settings[key]]));
      const next = {...source, ...patch};
      await this.writeSettingsSnapshot(this.settingsSnapshotForPersistence(source.actionPreferencesFuture ?? source.actionPreferences, next));
      if (this.unloading) return;
      for (const key of keys) if (this.settings[key] === opening.get(key)) this.settings[key] = next[key];
      const policy = captureSettingsPolicy(next), previous = this.savedSettingsPolicy ?? policy;
      const values = {...previous.values};
      for (const key of keys) values[key] = policy.values[key];
      this.savedSettingsPolicy = {values}; changed = true;
    });
    if (changed && !this.unloading) this.index.notifyPresentation();
    return changed;
  }

  /** Refresh bounded folder previews after a canvas menu edit changes eligible members. */
  async setCanvasContentVisibility(scope: "document" | "lenses", enabled: boolean, key?: ContentVisibilityKey): Promise<void> {
    if (await this.setContentVisibility(scope, enabled, key)) await this.refreshSavedSettings(false, true);
  }

  /** Open the shared desktop publication workflow in response to an explicit command or menu choice. */
  async openPublishModal(): Promise<void> {
    if (this.unloading || this.openingPublish || this.publishModal) return;
    this.openingPublish = true;
    try {
      const {PublishModal} = await import("./adapters/obsidian/PublishModal");
      if (this.unloading) return;
      const modal = new PublishModal(this.app, {translate: this.translator, version: this.manifest.version, hoverSource: KPLEX_VIEW_TYPE, index: this.index,
        revision: () => this.getIndexSourceRevision(), settings: () => this.settings, sitePreview: this.publicationPreview,
        presentationSettings: () => this.getViewSettings("leaf"),
        pinPaths: () => this.readSavedPins().flatMap(pin => pin.state === "ready" && pin.path ? [pin.path] : []),
        saveProfiles: (opening, next, current) => this.savePublicationProfiles(opening, next, current),
        saveExportPreferences: patch => this.savePublicationExportPreferences(patch),
        indexActivity: () => {if (!this.unloading) this.refreshIndexActivity(true);},
        indexStatus: {read: () => this.getIndexStatus(), subscribe: listener => this.subscribeIndexStatus(listener)},
        closed: () => {if (this.publishModal === modal) this.publishModal = null;}});
      this.publishModal = modal;
      modal.open();
    } catch {this.publishModal = null;if (!this.unloading) new Notice(this.translator("publish.failed"));}
    finally {this.openingPublish = false;}
  }

  /** Rebase each submitted export preference on the latest settings without modifying a profile. */
  private async savePublicationExportPreferences(patch: Partial<PublicationExportPreferences>): Promise<void> {
    await this.enqueueSettingsWrite(async () => {
      if (this.unloading) return;
      const source = this.settingsForWrite(), prior = source.publishExportPreferences;
      const preferences = {...(prior && typeof prior === "object" && !Array.isArray(prior) ? prior : {}), ...patch};
      const next = {...source, publishExportPreferences: preferences};
      await this.writeSettingsSnapshot(this.settingsSnapshotForPersistence(source.actionPreferencesFuture ?? source.actionPreferences, next));
      if (!this.unloading) this.settings.publishExportPreferences = preferences;
    });
  }

  /** Store only the private profile compartment through the existing settings reconciliation queue. */
  private async savePublicationProfiles(opening: unknown, next: PublicationProfiles, current: () => boolean): Promise<boolean> {
    const expected = JSON.stringify(opening);
    let committed = false;
    await this.enqueueSettingsWrite(async () => {
      const source = this.settingsForWrite();
      if (this.unloading || !current() || JSON.stringify(source.publishProfiles) !== expected) return;
      const draft = {...source, publishProfiles: next};
      await this.writeSettingsSnapshot(this.settingsSnapshotForPersistence(source.actionPreferencesFuture ?? source.actionPreferences, draft));
      if (!this.unloading && JSON.stringify(this.settings.publishProfiles) === expected) this.settings.publishProfiles = next;
      committed = true;
    });
    return committed;
  }

  /** Save an explicit common-property draft under its opening identity, without preparing sources.
   * Failed storage publishes nothing; dismissal cannot undo a write already accepted by the queue. */
  async updateCommonNodeProperties(opening: readonly NodeProperty[], rows: readonly NodeProperty[], isCurrent: () => boolean): Promise<boolean> {
    if (!validNodeProperties(rows)) throw new Error(this.translator("nodeProperties.changed"));
    const draft = rows.map(/** Detach the submitted form definitions before entering the existing settings queue. */ row => ({...row}));
    let committed = false;
    await this.enqueueSettingsWrite(/** Recheck after external adoption and merge only this finite configuration. */ async () => {
      const source = this.settingsForWrite();
      if (this.unloading || !isCurrent() || !appearanceThemes.themeValuesEqual(source.commonNodeProperties, opening)) return;
      const live = this.settings.commonNodeProperties, next = {...source, commonNodeProperties: draft};
      await this.writeSettingsSnapshot(this.settingsSnapshotForPersistence(source.actionPreferencesFuture ?? source.actionPreferences, next));
      if (this.unloading) {committed = true; return;}
      if (this.settings.commonNodeProperties === live) this.settings.commonNodeProperties = draft;
      const policy = captureSettingsPolicy(next), values = {...(this.savedSettingsPolicy ?? policy).values};
      values.commonNodeProperties = policy.values.commonNodeProperties;
      this.savedSettingsPolicy = {values}; committed = true;
    });
    if (committed && !this.unloading) this.index.notifyPresentation();
    return committed;
  }

  /** Read the temporary mode on the exact initiating canvas. */
  isCanvasReadOnly(hostLeaf?: WorkspaceLeaf): boolean {
    return this.documentSession(hostLeaf)?.editMode?.getSnapshot() ?? false;
  }

  /** Pin delayed writes to the initiating canvas, independently of focus. */
  captureCanvasEdit(hostLeaf?: WorkspaceLeaf): () => boolean {
    return this.documentSession(hostLeaf)?.editMode?.capture() ?? (() => true);
  }

  setCanvasReadOnly(hostLeaf: WorkspaceLeaf, value: boolean): void {
    const mode = this.documentSession(hostLeaf)?.editMode;
    if (!mode || mode.getSnapshot() === value) return;
    mode.set(value);
    if (!value) return;
    for (const [dialog, owner] of this.actionDialogs) {
      if (owner.hostLeaf === hostLeaf || owner.surfaceId && this.actionHostLeaf(owner.surfaceId) === hostLeaf) dialog.close();
    }
  }

  /** Retire K-Plex managed native destinations and outstanding dialogs without touching the notes. */
  private retireVaultEditing(): void {
    this.publishModal?.close();
    for (const dialog of this.actionDialogs.keys()) dialog.close();
    for (const host of [...this.sidecarLeaves.keys()]) void this.releaseSidecar(host);
  }

  /** Persist caller changes through the existing immutable settings classification. */
  async saveSettings(_reindex = false, notifyIndex = true): Promise<void> {
    if (this.savedSettingsPolicy) {
      const previous: AttachmentVisibilitySettings = Object.fromEntries(["showAttachments", ...ATTACHMENT_VISIBILITY_KEYS].map(/** Decode only this finite boolean compatibility policy. */ key =>
        [key, this.savedSettingsPolicy?.values[key as keyof typeof this.savedSettingsPolicy.values] === "true"]));
      Object.assign(this.settings, reconcileAttachmentVisibility(this.settings, previous));
    }
    // Capture historical same-length in-place ontology mutations once at their save boundary.
    // Ordinary immutable field edits and subsequent scene/compiler reads reuse the prepared lookup.
    ontologyConfiguration(this.settings, true);
    this.settings.primaryTagFieldLowerCase = this.settings.primaryTagField.toLowerCase().replaceAll(" ", "-");
    const next = captureSettingsPolicy(this.settings);
    const previousPolicy = this.savedSettingsPolicy;
    const effects = classifySettingsChange(previousPolicy ?? next, next);
    const localVideoPreferenceChanged = this.localVideoThumbnails?.syncPreference();
    const consentOnly = effects.changedKeys.length === 1 && effects.changedKeys[0] === "allowRemoteNodeImages";
    const layoutOnly = effects.changedKeys.length > 0 && effects.changedKeys.every(key =>
      key === "layoutProfiles" || key === "groupRelations" || key === "canvasViewSettings" || key === "commonNodeProperties"
      || key === "noteTypeProperties" || key === "trackpadPinchSensitivity" || key === "graphLensesReflow"
      || key === "nodeThumbnailSize" || key === "nodeThumbnailHoverSize");
    const appearanceChanged = effects.changedKeys.some(/** Legacy imperative saves delegate appearance synchronization to the one queued owner. */ key => STYLE_SETTINGS_KEYS.some(/** This is the appearance-write inventory, not the theme schema. */ field => field === key));
    const queuedAppearance = appearanceChanged && (this.settings.appearanceThemes || this.settings.appearanceThemesFuture !== undefined);
    // The appearance queue owns its durable policy baseline. Advancing it here would make a
    // retry or overlapping workflow save miss an appearance whose first disk write rejected.
    if (!queuedAppearance) this.savedSettingsPolicy = next;
    if (effects.changedKeys.includes("allowRemoteNodeImages")) {
      this.index.invalidateNodeVisuals();
      this.index.notifyPresentation();
    }
    if (localVideoPreferenceChanged) this.index.notifyPresentation();
    if (effects.semanticInvalidation) this.index.invalidateSemanticPolicy();
    try {
      if (queuedAppearance) await this.updateStyleSettings(/** Existing callers already published their imperative fields; persist their coherent snapshot even if its library matches. */ () => {},
        this.captureAppearanceOwner(), {persistExistingChanges: true});
      else await this.persistSettingsSnapshot();
    } catch (error) {
      if (!(error instanceof Error) || error.name !== "SettingsConflictError") throw error;
      if (!this.unloading) new Notice(error.message);
      return;
    }
    if (this.unloading) return;
    this.refreshPeriodicPins();
    // Preserve the established coverage decision; optional completion cannot hold the disk queue or Settings close.
    const needsSemantic = effects.semanticInvalidation || (effects.render && !effects.typographyOnly && !effects.paintOnly && !consentOnly && !layoutOnly && !isStyleOnlySettingsChange(effects) && !effects.changedKeys.every(/** Non-color theme geometry uses presentation/layout only. */ key => STYLE_SETTINGS_KEYS.some(/** Lens behavior keeps its separate owner. */ field => field === key)));
    await this.refreshSavedSettings(needsSemantic, true);
    // Workflow-only callers can still request their historical view notification. Changed settings
    // use the separate presentation channel and never pretend relationship evidence changed.
    if ((!effects.render || effects.typographyOnly) && notifyIndex && !localVideoPreferenceChanged) this.index.notifyPresentation();
  }

  private isDocumentLeafCandidate(leaf: WorkspaceLeaf | null, hostLeaf?: WorkspaceLeaf): leaf is WorkspaceLeaf {
    if (!leaf || isEmbeddedMarkdownLeaf(leaf) || this.isManagedSidecarLeaf(leaf) && (!hostLeaf || this.sidecarLeaves.get(hostLeaf) !== leaf)) return false;
    const viewState = leaf.getViewState();
    if (viewState.type === KPLEX_VIEW_TYPE || viewState.type === KPLEX_SIDEPANEL_VIEW_TYPE) return false;
    if (viewState.type === "empty" || leaf.view instanceof FileView || this.webViewerUrlForLeaf(leaf)) return true;

    // Background tabs can be DeferredView instances. Inspect serialized view state instead
    // of assuming leaf.view is already a FileView (Obsidian 1.7.2+ deferred views).
    const state = viewState.state as { file?: unknown } | undefined;
    return typeof state?.file === "string";
  }

  private leafIsAttached(leaf: WorkspaceLeaf): boolean {
    // iterateAllLeaves() can omit background tabs in a tab group. Type lookup includes them,
    // so a previously active document remains valid after K-Plex takes focus in the same group.
    return this.app.workspace.getLeavesOfType(leaf.getViewState().type).includes(leaf);
  }

  private leafGroupElement(leaf: WorkspaceLeaf | null): HTMLElement | null {
    if (!leaf) return null;
    const workspaceLeaf = leaf as WorkspaceLeaf & {
      containerEl?: HTMLElement;
      parent?: { containerEl?: HTMLElement } | null;
    };
    return workspaceLeaf.parent?.containerEl ?? workspaceLeaf.containerEl ?? leaf.view?.containerEl ?? null;
  }

  /** Capture the exact workspace rectangle currently owned by K-Plex plus its managed sidecar.
   * The individual host/sidecar ratio is retained so a left/right pair can move above/below (or
   * vice versa) without donating part of its combined footprint to an unrelated third pane. */
  private sidecarFootprint(hostLeaf: WorkspaceLeaf, sidecarLeaf: WorkspaceLeaf): SidecarFootprint | null {
    const hostGroup = this.leafGroupElement(hostLeaf);
    const sidecarGroup = this.leafGroupElement(sidecarLeaf);
    if (!hostGroup || !sidecarGroup || hostGroup.ownerDocument !== sidecarGroup.ownerDocument) return null;
    const host = hostGroup.getBoundingClientRect();
    const sidecar = sidecarGroup.getBoundingClientRect();
    if (host.width <= 8 || host.height <= 8 || sidecar.width <= 8 || sidecar.height <= 8) return null;
    const position = this.adjacentPosition(hostLeaf, sidecarLeaf);
    if (!position) return null;
    const horizontalPair = position === "left" || position === "right";
    const hostExtent = horizontalPair ? host.width : host.height;
    const sidecarExtent = horizontalPair ? sidecar.width : sidecar.height;
    const totalExtent = hostExtent + sidecarExtent;
    return {
      width: Math.max(host.right, sidecar.right) - Math.min(host.left, sidecar.left),
      height: Math.max(host.bottom, sidecar.bottom) - Math.min(host.top, sidecar.top),
      hostShare: totalExtent > 0 ? Math.max(0.1, Math.min(0.9, hostExtent / totalExtent)) : 0.5,
      ownerDocument: hostGroup.ownerDocument,
    };
  }

  private commonElementAncestor(a: HTMLElement, b: HTMLElement): HTMLElement | null {
    const ancestors = new Set<HTMLElement>();
    for (let current: HTMLElement | null = a; current; current = current.parentElement) ancestors.add(current);
    for (let current: HTMLElement | null = b; current; current = current.parentElement) {
      if (ancestors.has(current)) return current;
    }
    return null;
  }

  private splitAxis(element: HTMLElement): "width" | "height" | null {
    if (!element.classList.contains("workspace-split")) return null;
    const view = element.ownerDocument.defaultView ?? window;
    const direction = view.getComputedStyle(element).flexDirection;
    if (direction === "row" || direction === "row-reverse") return "width";
    if (direction === "column" || direction === "column-reverse") return "height";
    return null;
  }

  private visibleWorkspaceChildren(parent: HTMLElement): HTMLElement[] {
    const view = parent.ownerDocument.defaultView ?? window;
    return Array.from(parent.children)
      .map((child) => child as HTMLElement)
      .filter((child) => {
        if (!child.classList.contains("workspace-tabs") && !child.classList.contains("workspace-split")) return false;
        const style = view.getComputedStyle(child);
        const rect = child.getBoundingClientRect();
        return style.display !== "none" && style.visibility !== "hidden" && rect.width > 8 && rect.height > 8;
      });
  }

  private directChildContaining(parent: HTMLElement, descendant: HTMLElement): HTMLElement | null {
    let current: HTMLElement | null = descendant;
    while (current && current.parentElement && current.parentElement !== parent) current = current.parentElement;
    return current?.parentElement === parent ? current : null;
  }

  private setWorkspaceBasis(element: HTMLElement, pixels: number): void {
    if (!Number.isFinite(pixels) || pixels <= 8) return;
    // Dynamic split geometry is still expressed through Obsidian's DOM helper rather than direct
    // style mutation so this remains CodeScanner-friendly.
    element.setCssStyles({ flexBasis: `${Math.max(8, Math.round(pixels))}px` });
  }

  private rebalanceWorkspaceSplit(
    split: HTMLElement,
    primary: Array<{ element: HTMLElement; pixels: number }>,
  ): void {
    const axis = this.splitAxis(split);
    if (!axis) return;
    const children = this.visibleWorkspaceChildren(split);
    const primaryElements = new Set(primary.map(({ element }) => element));
    if (primary.some(({ element }) => !children.includes(element))) return;
    const size = (element: HTMLElement) => {
      const rect = element.getBoundingClientRect();
      return axis === "width" ? rect.width : rect.height;
    };
    const total = children.reduce((sum, child) => sum + size(child), 0);
    if (total <= 16) return;
    const peers = children.filter((child) => !primaryElements.has(child));
    const minimumPeerTotal = peers.length * 48;
    const requestedPrimary = primary.reduce((sum, item) => sum + item.pixels, 0);
    const primaryTotal = Math.max(48 * primary.length, Math.min(requestedPrimary, total - minimumPeerTotal));
    const requestScale = requestedPrimary > 0 ? primaryTotal / requestedPrimary : 1;
    for (const item of primary) this.setWorkspaceBasis(item.element, item.pixels * requestScale);

    if (!peers.length) return;
    const remaining = Math.max(minimumPeerTotal, total - primaryTotal);
    const currentPeerTotal = peers.reduce((sum, peer) => sum + size(peer), 0);
    for (const peer of peers) {
      const share = currentPeerTotal > 0 ? size(peer) / currentPeerTotal : 1 / peers.length;
      this.setWorkspaceBasis(peer, remaining * share);
    }
  }

  /** Re-establish the pre-move K-Plex+sidecar bounding rectangle using only the workspace branches
   * that participate in the move. Unlike the earlier workaround, this does not repeatedly rebalance
   * arbitrary ancestors: it freezes current peer sizes once and restores the pair's own allocation. */
  private applySidecarFootprint(hostLeaf: WorkspaceLeaf, sidecarLeaf: WorkspaceLeaf, footprint: SidecarFootprint): void {
    const hostGroup = this.leafGroupElement(hostLeaf);
    const sidecarGroup = this.leafGroupElement(sidecarLeaf);
    if (!hostGroup || !sidecarGroup || hostGroup.ownerDocument !== footprint.ownerDocument || sidecarGroup.ownerDocument !== footprint.ownerDocument) return;

    let common = this.commonElementAncestor(hostGroup, sidecarGroup);
    while (common && !common.classList.contains("workspace-split")) common = common.parentElement;
    if (!common) return;

    const hostBranch = this.directChildContaining(common, hostGroup);
    const sidecarBranch = this.directChildContaining(common, sidecarGroup);
    const axis = this.splitAxis(common);
    if (!hostBranch || !sidecarBranch || hostBranch === sidecarBranch || !axis) return;

    const children = this.visibleWorkspaceChildren(common);
    const pairIsWholeSplit = children.length === 2 && children.includes(hostBranch) && children.includes(sidecarBranch);
    const targetPairExtent = axis === "width" ? footprint.width : footprint.height;
    const currentPairExtent = (() => {
      const a = hostBranch.getBoundingClientRect();
      const b = sidecarBranch.getBoundingClientRect();
      return axis === "width" ? a.width + b.width : a.height + b.height;
    })();

    // Keep the host/sidecar split ratio stable. If the pair shares this split with unrelated panes,
    // restore the exact old pair extent and give the remaining pixels back to those peers in their
    // current proportions. Making all flex bases sum to the settled split extent avoids flex-grow
    // immediately undoing the correction.
    const ratioExtent = pairIsWholeSplit ? currentPairExtent : targetPairExtent;
    this.rebalanceWorkspaceSplit(common, [
      { element: hostBranch, pixels: ratioExtent * footprint.hostShare },
      { element: sidecarBranch, pixels: ratioExtent * (1 - footprint.hostShare) },
    ]);
    if (!pairIsWholeSplit) return;

    // A dedicated pair split may itself compete with an unrelated third pane higher in the tree.
    // Restore the pair branch against each outer split axis, which preserves the old bounding box
    // even when the sidecar changes from left/right to above/below.
    let branch: HTMLElement = common;
    for (let parent = branch.parentElement; parent; branch = parent, parent = parent.parentElement) {
      if (!parent.classList.contains("workspace-split")) continue;
      const parentAxis = this.splitAxis(parent);
      if (!parentAxis) continue;
      const directBranch = this.directChildContaining(parent, branch);
      if (!directBranch) continue;
      const peers = this.visibleWorkspaceChildren(parent);
      if (!peers.includes(directBranch) || peers.length < 2) continue;
      const desired = parentAxis === "width" ? footprint.width : footprint.height;
      this.rebalanceWorkspaceSplit(parent, [{ element: directBranch, pixels: desired }]);
      break;
    }
  }

  private async waitForWorkspaceLayout(hostLeaf: WorkspaceLeaf, frames = 2): Promise<void> {
    const hostGroup = this.leafGroupElement(hostLeaf);
    const viewWindow = hostGroup?.ownerDocument.defaultView ?? window;
    for (let i = 0; i < frames; i += 1) {
      await new Promise<void>((resolve) => viewWindow.requestAnimationFrame(() => resolve()));
    }
  }

  private async restoreSidecarFootprint(hostLeaf: WorkspaceLeaf, sidecarLeaf: WorkspaceLeaf, footprint: SidecarFootprint): Promise<void> {
    // Obsidian may collapse/reparent a now-single-child split one frame after detach. Re-apply after
    // each of two settle points, but do not create a resize loop or touch the workspace afterward.
    await this.waitForWorkspaceLayout(hostLeaf, 2);
    this.applySidecarFootprint(hostLeaf, sidecarLeaf, footprint);
    await this.waitForWorkspaceLayout(hostLeaf, 2);
    this.applySidecarFootprint(hostLeaf, sidecarLeaf, footprint);
  }

  /** Advance ownership/toggle incarnation, never persisted or used as an ownership inventory. */
  private advancePlexFoldRevision(host: WorkspaceLeaf): void {
    this.plexFoldRevisions.set(host, (this.plexFoldRevisions.get(host) ?? 0) + 1);
  }

  /** Explicitly claim one native Sidecar incarnation; reacquiring the same leaf retires old intent. */
  private setSidecarOwner(host: WorkspaceLeaf, leaf: WorkspaceLeaf): void {
    for (const [other, managed] of [...this.sidecarLeaves]) if (other !== host && managed === leaf) this.deleteSidecarOwner(other);
    for (const other of [...this.app.workspace.getLeavesOfType(KPLEX_VIEW_TYPE), ...this.app.workspace.getLeavesOfType(KPLEX_SIDEPANEL_VIEW_TYPE)]) {
      if (other === host) continue;
      const previous = this.documentSession(other);if (!previous) continue;
      if (previous.linkedDocumentLeaf === leaf) {
        previous.retire();previous.linkedDocumentLeaf = null;previous.targetId = null;
        previous.preferences.documentSyncMode = "off";previous.preferences.sidecarOpen = false;previous.persist();
      }
      if (previous.lastDocumentLeaf === leaf) previous.lastDocumentLeaf = null;
    }
    this.restoreCollapsedPlex(host);
    this.advancePlexFoldRevision(host);
    this.sidecarLeaves.set(host, leaf);
    const session = this.documentSession(host);
    if (session) {session.retire();session.targetId = nativeLeafId(this.app.workspace, leaf);}
  }

  /** Visibility is restored synchronously before native ownership can be removed or replaced. */
  private deleteSidecarOwner(host: WorkspaceLeaf): void {
    this.restoreCollapsedPlex(host);
    this.advancePlexFoldRevision(host);
    this.sidecarLeaves.delete(host);
    this.documentSession(host)?.retire();
    this.passiveSidecarSyncRequests.delete(host);
  }

  /** Undo only this captured session, including detached DOM; automatic restoration never focuses. */
  private restoreCollapsedPlex(hostLeaf: WorkspaceLeaf): void {
    const session = this.collapsedPlexHosts.get(hostLeaf);
    if (!session) return;
    this.collapsedPlexHosts.delete(hostLeaf);
    this.advancePlexFoldRevision(hostLeaf);
    session.dispose();
    this.notifySidecar();
    this.onKplexVisibilityMayHaveChanged();
  }

  /** Native reveal/fullscreen/remount retires a fold before its current DOM or React owner moves. */
  restorePlexFoldBeforeReveal(hostLeaf: WorkspaceLeaf): void { this.restoreCollapsedPlex(hostLeaf); }

  /** Inspect ephemeral state without changing Sidecar ownership or touching graph readiness. */
  isPlexFoldedForSidecar(hostLeaf: WorkspaceLeaf): boolean { return this.collapsedPlexHosts.has(hostLeaf); }

  /** Build a pure, finite host capture; metadata identity memoization has no native side effects.
   * Only two direct native tab groups may share the affected split. Unsafe third/partial/nested
   * branches remain expanded, while an already-folded session always retains its recovery route. */
  readPlexFoldCandidate(hostLeaf: WorkspaceLeaf): PlexFoldCandidate | null {
    if (this.unloading) return null;
    const session = this.collapsedPlexHosts.get(hostLeaf);
    if (session) return { ...session.candidate, token: this.plexFoldToken(session.candidate), folded: true, session };
    const hostView = hostLeaf.view;
    const sidecarLeaf = this.sidecarLeaves.get(hostLeaf);
    if (!(hostView instanceof KplexView) || !sidecarLeaf || this.sidecarMovingHosts.has(hostLeaf)
      || !this.leafIsAttached(hostLeaf) || !this.leafIsAttached(sidecarLeaf)) return null;
    const hostGroup = this.leafGroupElement(hostLeaf), sidecarGroup = this.leafGroupElement(sidecarLeaf);
    const split = hostGroup?.parentElement;
    if (!hostGroup || !sidecarGroup || !split || hostGroup === sidecarGroup
      || !hostGroup.classList.contains("workspace-tabs") || !sidecarGroup.classList.contains("workspace-tabs")
      || sidecarGroup.parentElement !== split || !split.classList.contains("workspace-split")
      || hostGroup.ownerDocument !== sidecarGroup.ownerDocument) return null;
    const branches = Array.from(split.children).filter(child => child.classList.contains("workspace-tabs") || child.classList.contains("workspace-split"));
    const axis = this.splitAxis(split);
    if (branches.length !== 2 || !branches.includes(hostGroup) || !branches.includes(sidecarGroup) || !axis) return null;
    let position = this.adjacentPosition(hostLeaf, sidecarLeaf);
    if (!position) {
      const conflicting = [...this.collapsedPlexHosts.values()].some(fold =>
        [fold.candidate.hostGroup, fold.candidate.sidecarGroup].some(group => group === hostGroup || group === sidecarGroup));
      if (!conflicting) return null;
      const before = branches.indexOf(sidecarGroup) < branches.indexOf(hostGroup);
      position = axis === "width" ? before ? "left" : "right" : before ? "above" : "below";
    }
    if (axis !== (position === "left" || position === "right" ? "width" : "height")) return null;
    const recoveryHost = sidecarGroup.querySelector<HTMLElement>(":scope > .workspace-tab-container");
    const ownerWindow = hostGroup.ownerDocument.defaultView;
    if (!recoveryHost || !ownerWindow) return null;
    const ancestors: HTMLElement[] = [];
    for (let ancestor: HTMLElement | null = split.parentElement; ancestor; ancestor = ancestor.parentElement) ancestors.push(ancestor);
    const hostExtent = hostGroup.getBoundingClientRect()[axis], sidecarExtent = sidecarGroup.getBoundingClientRect()[axis];
    const hostShare = hostExtent > 8 && sidecarExtent > 8 ? hostExtent / (hostExtent + sidecarExtent) : null;
    const capture: PlexFoldCandidate = { token: "", hostLeaf, sidecarLeaf, hostView, generation: hostView.getPlexFoldGeneration(), hostShare,
      hostGroup, sidecarGroup, split, ancestors, sidecarView: sidecarLeaf.view, sidecarType: sidecarLeaf.getViewState().type,
      recoveryHost, ownerWindow, position, folded: false };
    return { ...capture, token: this.plexFoldToken(capture) };
  }

  /** Create an opaque pair incarnation without retaining a parallel native ownership registry. */
  private plexFoldToken(candidate: PlexFoldCandidate): string {
    return [plexFoldIdentity(candidate.hostView), candidate.generation, plexFoldIdentity(candidate.sidecarLeaf),
      plexFoldIdentity(candidate.hostGroup), plexFoldIdentity(candidate.sidecarGroup), plexFoldIdentity(candidate.split),
      plexFoldIdentity(candidate.recoveryHost), ...candidate.ancestors.map(plexFoldIdentity),
      this.plexFoldRevisions.get(candidate.hostLeaf) ?? 0].join(":");
  }

  /** Enumerate only existing associations/folds in the invoking native window, never graph nodes. */
  readPlexFoldCandidates(ownerWindow: Window): readonly PlexFoldCandidate[] {
    const hosts = new Set([...this.sidecarLeaves.keys(), ...this.collapsedPlexHosts.keys()]);
    return [...hosts].map(host => this.readPlexFoldCandidate(host)).filter((candidate): candidate is PlexFoldCandidate => candidate?.ownerWindow === ownerWindow);
  }

  /** Distinguish an owned unsafe arrangement from an absent/unsupported native companion. */
  readPlexFoldUnavailableReason(hostLeaf: WorkspaceLeaf): "sidecar.foldUnsupportedLayout" | "sidecar.foldUnavailable" {
    return this.sidecarLeaves.has(hostLeaf) && hostLeaf.view instanceof KplexView
      ? "sidecar.foldUnsupportedLayout" : "sidecar.foldUnavailable";
  }

  /** Validate accepted intent against the same incarnation; a stale explicit owner never falls through. */
  isPlexFoldCandidateCurrent(candidate: PlexFoldCandidate): boolean {
    const current = this.readPlexFoldCandidate(candidate.hostLeaf);
    return current !== null && current.token === candidate.token && current.folded === candidate.folded
      && current.hostView === candidate.hostView && current.hostGroup === candidate.hostGroup
      && current.sidecarGroup === candidate.sidecarGroup && current.split === candidate.split
      && current.recoveryHost === candidate.recoveryHost && current.ownerWindow === candidate.ownerWindow
      && (!candidate.folded || current.session === candidate.session);
  }

  /** Validate captured native topology while hidden; zero host geometry is never an adjacency test. */
  private isPlexFoldSessionValid(session: PlexFoldSession): boolean {
    const c = session.candidate;
    const ancestors: HTMLElement[] = [];
    for (let ancestor: HTMLElement | null = c.split.parentElement; ancestor; ancestor = ancestor.parentElement) ancestors.push(ancestor);
    const unexpectedEmpty = c.sidecarLeaf.getViewState().type === "empty"
      && (c.sidecarType !== "empty" || c.sidecarLeaf.view !== c.sidecarView)
      && !this.sidecarMovingHosts.has(c.hostLeaf) && !this.passiveSidecarSyncRequests.get(c.hostLeaf)?.pending;
    return !unexpectedEmpty && ancestors.length === c.ancestors.length && ancestors.every((ancestor, index) => ancestor === c.ancestors[index])
      && !this.unloading && this.collapsedPlexHosts.get(c.hostLeaf) === session
      && this.sidecarLeaves.get(c.hostLeaf) === c.sidecarLeaf && this.leafIsAttached(c.hostLeaf) && this.leafIsAttached(c.sidecarLeaf)
      && c.hostLeaf.view === c.hostView && c.hostView.getPlexFoldGeneration() === c.generation
      && this.leafGroupElement(c.hostLeaf) === c.hostGroup && this.leafGroupElement(c.sidecarLeaf) === c.sidecarGroup
      && c.hostGroup.ownerDocument.defaultView === c.ownerWindow && c.sidecarGroup.ownerDocument === c.hostGroup.ownerDocument
      && c.hostGroup.parentElement === c.split && c.sidecarGroup.parentElement === c.split
      && c.sidecarGroup.querySelector(":scope > .workspace-tab-container") === c.recoveryHost && c.hostGroup.isConnected && c.sidecarGroup.isConnected
      && Array.from(c.split.children).filter(child => child.classList.contains("workspace-tabs") || child.classList.contains("workspace-split")).length === 2
      && this.splitAxis(c.split) === (c.position === "left" || c.position === "right" ? "width" : "height");
  }

  /** Restore invalid sessions before releasing only their exact native association; no replacement adoption. */
  private reconcilePlexFolds(): boolean {
    let changed = false;
    for (const [host, session] of [...this.collapsedPlexHosts]) {
      if (this.isPlexFoldSessionValid(session)) continue;
      this.restoreCollapsedPlex(host);
      if (this.sidecarLeaves.get(host) !== session.sidecarLeaf) continue;
      this.deleteSidecarOwner(host);
      const document = this.documentSession(host);
      if (document?.linkedDocumentLeaf === session.sidecarLeaf) { document.linkedDocumentLeaf = null; document.preferences.documentSyncMode = "off"; }
      if (document) {document.preferences.sidecarOpen = false;document.persist();}
      changed = true;
    }
    return changed;
  }

  /** Toggle exactly one captured host pair. All transitions commit synchronously before optional native reveal. */
  async togglePlexFold(candidate: PlexFoldCandidate): Promise<boolean> {
    if (!this.isPlexFoldCandidateCurrent(candidate)) return false;
    if (candidate.folded) { await this.expandPlexFromSidecar(candidate.hostLeaf); return true; }
    for (const [host, session] of [...this.collapsedPlexHosts]) {
      if ([session.candidate.hostGroup, session.candidate.sidecarGroup].some(group => group === candidate.hostGroup || group === candidate.sidecarGroup)) this.restoreCollapsedPlex(host);
    }
    if (!this.isPlexFoldCandidateCurrent(candidate)) return false;
    const active = this.app.workspace.getActiveViewOfType(ItemView)?.leaf;
    const focusLeavesHost = (active && this.leafGroupElement(active) === candidate.hostGroup)
      || candidate.hostGroup.contains(candidate.hostGroup.ownerDocument.activeElement);
    let focusTarget: WorkspaceLeaf | null = null;
    if (focusLeavesHost) {
      this.app.workspace.iterateAllLeaves(/** Preserve the surviving group's native selected tab. */ leaf => {
        if (this.leafGroupElement(leaf) === candidate.sidecarGroup && this.leafTabIsActive(leaf)) focusTarget = leaf;
      });
      if (!focusTarget) return false;
    }
    candidate.hostView.prepareForPlexFold();
    if (!this.isPlexFoldCandidateCurrent(candidate)) return false;
    let session: PlexFoldSession | null = null;
    try {
      session = new PlexFoldSession(candidate, this.translator("sidecar.unfoldPlex"),
        /** A stale control/observer owns only its exact captured session. */ () => session !== null && this.isPlexFoldSessionValid(session),
        /** Window retirement restores without stealing focus or persisting folded state. */ () => { if (this.collapsedPlexHosts.get(candidate.hostLeaf) === session) this.restoreCollapsedPlex(candidate.hostLeaf); },
        /** Native modifier-click composes restoration and close through the same exact owner. */ maximize => { if (this.collapsedPlexHosts.get(candidate.hostLeaf) === session) void this.expandPlexFromSidecar(candidate.hostLeaf, maximize); });
      this.collapsedPlexHosts.set(candidate.hostLeaf, session);
      this.advancePlexFoldRevision(candidate.hostLeaf);
      if (!session.hide()) { this.restoreCollapsedPlex(candidate.hostLeaf); return false; }
    } catch {
      if (session && this.collapsedPlexHosts.get(candidate.hostLeaf) === session) this.restoreCollapsedPlex(candidate.hostLeaf);
      else session?.dispose();
      return false;
    }
    // Focus only when it would otherwise remain inside the disappearing group. Select the native
    // group's current tab, never force the managed Sidecar over an unrelated selected sibling.
    try { if (focusTarget) this.app.workspace.setActiveLeaf(focusTarget, { focus: true }); }
    catch { this.restoreCollapsedPlex(candidate.hostLeaf); return false; }
    this.notifySidecar(); this.onKplexVisibilityMayHaveChanged();
    return true;
  }

  /** Retain the existing fold-only host entry point; published commands use the true toggle owner. */
  async collapsePlexForSidecar(hostLeaf: WorkspaceLeaf): Promise<void> {
    if (this.collapsedPlexHosts.has(hostLeaf)) return;
    const candidate = this.readPlexFoldCandidate(hostLeaf);
    if (!candidate) { new Notice(this.translator(this.readPlexFoldUnavailableReason(hostLeaf))); return; }
    await this.togglePlexFold(candidate);
  }

  /** Explicit recovery reveals the exact live view; delayed completion yields to newer native selection.
   * Modifier intent additionally closes only the captured managed companion after a valid reveal. */
  async expandPlexFromSidecar(hostLeaf: WorkspaceLeaf, maximize = false): Promise<void> {
    const session = this.collapsedPlexHosts.get(hostLeaf);
    if (!session) return;
    const c = session.candidate;
    this.restoreCollapsedPlex(hostLeaf);
    const revision = this.plexFoldRevisions.get(hostLeaf);
    if (this.unloading || hostLeaf.view !== c.hostView || c.hostView.getPlexFoldGeneration() !== c.generation || !this.leafIsAttached(hostLeaf)) return;
    const reveal = this.app.workspace.revealLeaf(hostLeaf);
    // Native reveal may synchronously select the target before its loading promise settles.
    // Its later completion must not add a focus change after a different tab was selected.
    const activeAfterReveal = this.app.workspace.getActiveViewOfType(ItemView)?.leaf;
    await reveal;
    /** Native focus listeners can synchronously replace ownership or selection; fence both effects. */
    const current = (active: WorkspaceLeaf | undefined): boolean => !this.unloading && this.plexFoldRevisions.get(hostLeaf) === revision && !this.collapsedPlexHosts.has(hostLeaf) && hostLeaf.view === c.hostView
      && c.hostView.getPlexFoldGeneration() === c.generation && this.leafIsAttached(hostLeaf)
      && this.app.workspace.getActiveViewOfType(ItemView)?.leaf === active;
    if (current(activeAfterReveal)) {
      this.app.workspace.setActiveLeaf(hostLeaf, { focus: true });
      if (maximize && current(hostLeaf) && this.sidecarLeaves.get(hostLeaf) === c.sidecarLeaf) await this.closeSidecar(hostLeaf);
    }
  }

  private leafRect(leaf: WorkspaceLeaf | null): DOMRect | null {
    if (!leaf) return null;
    // ItemView.containerEl excludes the tab header. That is harmless for left/right splits, but
    // for an above/below split it creates a ~tab-height gap between the two measured rectangles,
    // so a genuinely adjacent pane was misclassified as non-adjacent and its sidecar controls
    // disappeared. Prefer the containing workspace tab-group chrome when available; fall back to
    // the leaf/view containers for compatibility with non-standard views and older Obsidian builds.
    const workspaceLeaf = leaf as WorkspaceLeaf & {
      containerEl?: HTMLElement;
      parent?: { containerEl?: HTMLElement } | null;
    };
    const candidates = [workspaceLeaf.parent?.containerEl, workspaceLeaf.containerEl, leaf.view?.containerEl];
    for (const element of candidates) {
      if (!element?.isConnected) continue;
      const rect = element.getBoundingClientRect();
      if (rect.width > 8 && rect.height > 8) return rect;
    }
    return null;
  }

  private leafIsVisible(leaf: WorkspaceLeaf | null): boolean {
    if (!leaf) return false;
    // Do not use leafRect() here: that helper intentionally falls back to the containing tab-group
    // chrome for sidecar geometry, but a hidden tab shares the same visible tab-group rectangle.
    // Demand gating must inspect the leaf/view surface itself so background tabs remain dormant.
    const workspaceLeaf = leaf as WorkspaceLeaf & { containerEl?: HTMLElement };
    for (const element of [workspaceLeaf.containerEl, leaf.view?.containerEl]) {
      if (!element?.isConnected) continue;
      const view = element.ownerDocument.defaultView ?? window;
      const style = view.getComputedStyle(element);
      if (style.display === "none" || style.visibility === "hidden") continue;
      const rect = element.getBoundingClientRect();
      if (rect.width > 8 && rect.height > 8) return true;
    }
    return false;
  }

  isKplexLeafVisible(leaf: WorkspaceLeaf | null): boolean {
    return this.isKplexLeaf(leaf) && this.leafIsVisible(leaf);
  }

  /**
   * Grant normal background throughput only to an active Plex in its focused owning document.
   * Visible sidepanels beside another active editor and unfocused popouts keep finite slower work.
   * Only a startup snapshot may use a focused editor while the actual owner remains visible.
   * Pacing callers never consult Sidecar ownership, workspace geometry or serialized state.
   */
  private isKplexIndexingForeground(startupSave = false): boolean {
    const view = this.app.workspace.getActiveViewOfType(ItemView);
    if (!view) return false;
    const type = view.getViewType();
    const owner = view.containerEl.ownerDocument;
    if (type === KPLEX_VIEW_TYPE || type === KPLEX_SIDEPANEL_VIEW_TYPE) {
      return owner.visibilityState !== "hidden" && owner.hasFocus();
    }
    if (!startupSave || type !== "markdown" || this.unloading || this.settings.backgroundIndexingEffort === 0
      || owner.visibilityState === "hidden" || !owner.hasFocus() || view.leaf.view !== view) return false;
    for (const [host, sidecar] of this.sidecarLeaves) {
      if (sidecar !== view.leaf) continue;
      return host.view.containerEl.ownerDocument === owner && this.leafIsAttached(host) && this.leafIsAttached(sidecar)
        && this.isKplexLeafVisible(host) && this.leafIsVisible(sidecar);
    }
    return false;
  }

  /** Native focus and live scheduling preferences only wake retained work; they never invalidate data. */
  refreshIndexActivity(force = false): void {
    const foreground = this.isKplexIndexingForeground();
    if (!force && foreground === this.lastIndexForeground) {
      // Other apps and editors all pace as inactive. Returning to a Sidecar can still admit
      // a held startup save without restarting automatic graph work or inventing a change.
      if (!foreground) this.index?.refreshStartupCacheFocus?.();
      return;
    }
    this.lastIndexForeground = foreground;
    for (const path of this.index?.refreshHostActivity() ?? []) this.visibleMetadataPaths.add(path);
    if (!this.isBackgroundIndexingPaused() && !this.unloading && this.initialIndexComplete) {
      const pending = this.visibleMetadataPaths.values().next();
      if (!pending.done) this.scheduleVisibleMetadataRefresh(pending.value);
      if (this.indexDirty && this.hasIndexMaintenanceDemand() && !this.rebuildTask && this.rebuildTimer === null) {
        // Resume the existing backlog without manufacturing a source revision or invalidation.
        this.rebuildTimer = window.setTimeout(() => {
          this.rebuildTimer = null;
          void this.rebuildIndex(false, false, "coalesced-backlog");
        }, 0);
      }
    }
    this.notifyStartupProgress(true);
  }

  /** Initial preparation keeps its existing exemption; later automatic catch-up waits for focus. */
  private isBackgroundIndexingPaused(): boolean {
    return this.initialIndexComplete && this.settings.backgroundIndexingEffort === 0 && !this.isKplexIndexingForeground();
  }

  /** Keep opted-in Eager preparation current while canvases are closed. Use captured startup
   * policy, never a newly edited preference; dormant and On-demand sessions retain view demand. */
  private hasIndexMaintenanceDemand(): boolean {
    return this.hasVisibleKplexSurface() || this.layoutReady && this.indexPreparationAdmitted
      && this.startupIndexPolicy.beforeView && this.startupIndexPolicy.mode === "eager";
  }

  private hasVisibleKplexSurface(): boolean {
    return this.currentVisibleKplexLeaves().size > 0;
  }

  private currentVisibleKplexLeaves(): Set<WorkspaceLeaf> {
    return new Set([
      ...this.app.workspace.getLeavesOfType(KPLEX_VIEW_TYPE),
      ...this.app.workspace.getLeavesOfType(KPLEX_SIDEPANEL_VIEW_TYPE),
    ].filter((leaf) => this.leafIsVisible(leaf)));
  }

  subscribeKplexVisibility(listener: () => void): () => void {
    this.kplexVisibilityListeners.add(listener);
    return () => this.kplexVisibilityListeners.delete(listener);
  }

  private onKplexVisibilityMayHaveChanged(): void {
    if (!this.layoutReady) return;
    const nextVisible = this.currentVisibleKplexLeaves();
    const visibilityChanged = nextVisible.size !== this.visibleKplexLeaves.size ||
      [...nextVisible].some((leaf) => !this.visibleKplexLeaves.has(leaf));
    this.visibleKplexLeaves = nextVisible;
    if (visibilityChanged) {
      for (const listener of this.kplexVisibilityListeners) listener();
    }
    if (nextVisible.size > 0) {
      if (this.indexDirty || !this.initialIndexComplete) void this.ensureIndexReady("view-visible");
      return;
    }
    if (this.hasIndexMaintenanceDemand()) return;
    if (this.rebuildTimer !== null) {
      window.clearTimeout(this.rebuildTimer);
      this.rebuildTimer = null;
      this.notifyIndexStatus();
    }
    // Only demand-driven sessions pause here; opted-in Eager work keeps its timer and save debt.
    if (this.initialIndexComplete || Platform.isIosApp) this.index.cancelRebuild("view-hidden");
    this.index.cancelPendingPersistence();
  }

  private leafViewIsLoaded(leaf: WorkspaceLeaf | null): boolean {
    if (!leaf) return false;
    const view = leaf.view as LoadAwareView;
    if (typeof view?._loaded === "boolean") return view._loaded;
    // `_loaded` is an intentionally isolated compatibility hint for Deferred/FileView startup.
    // Public signals remain the primary criteria, so views without that private property work too.
    return leaf.view instanceof FileView ? Boolean(leaf.view.file) : this.leafIsVisible(leaf);
  }

  private adjacentPosition(hostLeaf: WorkspaceLeaf, otherLeaf: WorkspaceLeaf): SidecarPosition | null {
    if (hostLeaf === otherLeaf) return null;
    // DOMRect coordinates are local to a window. A pinned tab moved to a pop-out must therefore
    // never be considered geometrically adjacent just because its separate window happens to use
    // similar viewport coordinates.
    const hostDocument = hostLeaf.view?.containerEl?.ownerDocument;
    const otherDocument = otherLeaf.view?.containerEl?.ownerDocument;
    if (hostDocument && otherDocument && hostDocument !== otherDocument) return null;
    const host = this.leafRect(hostLeaf);
    const other = this.leafRect(otherLeaf);
    if (!host || !other) return null;
    const tolerance = 24;
    const minOverlap = 32;
    const verticalOverlap = Math.min(host.bottom, other.bottom) - Math.max(host.top, other.top);
    const horizontalOverlap = Math.min(host.right, other.right) - Math.max(host.left, other.left);
    if (verticalOverlap >= minOverlap) {
      if (Math.abs(other.right - host.left) <= tolerance) return "left";
      if (Math.abs(other.left - host.right) <= tolerance) return "right";
    }
    if (horizontalOverlap >= minOverlap) {
      if (Math.abs(other.bottom - host.top) <= tolerance) return "above";
      if (Math.abs(other.top - host.bottom) <= tolerance) return "below";
    }
    return null;
  }

  /** Read a real file directly from the currently materialized view, regardless of file type. */
  private loadedFileForLeaf(leaf: WorkspaceLeaf | null): TFile | null {
    if (!leaf || !("file" in leaf.view)) return null;
    const file = leaf.view.file;
    return file instanceof TFile ? file : null;
  }

  /** Resolve URL identity from either the native Web Viewer or K-Plex's dedicated Sidecar player. */
  private webViewerUrlForLeaf(leaf: WorkspaceLeaf | null): string | null {
    if (!leaf) return null;
    const viewState = leaf.getViewState();
    if (viewState.type !== "webviewer" && viewState.type !== KPLEX_YOUTUBE_VIEW_TYPE) return null;
    const state = viewState.state as { url?: unknown } | undefined;
    return typeof state?.url === "string" && state.url.trim() ? state.url.trim() : null;
  }

  /** Record every active leaf change in chronological order; qualification happens when history is resolved. */
  private rememberLeafActivation(leaf: WorkspaceLeaf | null): void {
    if (!leaf || this.startupInitializing) return;
    this.recentLeafHistory.push(leaf);
    const overflow = this.recentLeafHistory.length - RECENT_LEAF_HISTORY_LIMIT;
    if (overflow > 0) this.recentLeafHistory.splice(0, overflow);
    if (!this.startupInitializing && this.fileForLeaf(leaf)) this.lastDocumentLeaf = leaf;
  }

  private rememberDocumentLeaf(leaf: WorkspaceLeaf | null): void {
    if (this.isDocumentLeafCandidate(leaf) && this.leafIsVisible(leaf)) this.lastDocumentLeaf = leaf;
  }

  /** Drop closed leaves while preserving the exact activation sequence of all surviving entries. */
  private pruneRecentLeafHistory(): void {
    if (this.recentLeafHistory.length === 0) return;
    const leavesByType = new Map<string, Set<WorkspaceLeaf>>();
    this.recentLeafHistory = this.recentLeafHistory.filter((leaf) => {
      const type = leaf.getViewState().type;
      let attached = leavesByType.get(type);
      if (!attached) {
        attached = new Set(this.app.workspace.getLeavesOfType(type));
        leavesByType.set(type, attached);
      }
      return attached.has(leaf);
    });
  }

  private validateLinkedDocumentLeaf(hostLeaf?: WorkspaceLeaf): void {
    const session = this.documentSession(hostLeaf);
    if (session?.linkedDocumentLeaf && !this.leafIsAttached(session.linkedDocumentLeaf)) {session.linkedDocumentLeaf = null;session.retire();}
    if (session?.lastDocumentLeaf && !this.leafIsAttached(session.lastDocumentLeaf)) session.lastDocumentLeaf = null;
    this.pruneRecentLeafHistory();
  }

  /** Resolve deliberate native activation history, excluding another view's managed companion. */
  private findRecentDocumentLeaf(hostLeaf?: WorkspaceLeaf): WorkspaceLeaf | null {
    this.validateLinkedDocumentLeaf(hostLeaf);
    const session = this.documentSession(hostLeaf);
    /** Capture only a verified native coordinate; lookup/render never writes settings or workspace. */
    const remember = (leaf: WorkspaceLeaf): void => {
      if (session) {session.lastDocumentLeaf = leaf;session.targetId = nativeLeafId(this.app.workspace, leaf);}
    };
    const eligible = (leaf: WorkspaceLeaf | null): leaf is WorkspaceLeaf => this.isDocumentLeafCandidate(leaf, hostLeaf);

    // Walk real activation history backward. K-Plex/utility leaves are naturally skipped because
    // they do not currently resolve to a vault file; hidden siblings in the same tab group remain valid.
    for (let index = this.recentLeafHistory.length - 1; index >= 0; index -= 1) {
      const leaf = this.recentLeafHistory[index];
      if (!eligible(leaf) || !this.fileForLeaf(leaf) && !this.webViewerUrlForLeaf(leaf)) continue;
      remember(leaf);
      return leaf;
    }

    if (eligible((session?.lastDocumentLeaf ?? this.lastDocumentLeaf)) && this.leafIsVisible((session?.lastDocumentLeaf ?? this.lastDocumentLeaf))) return (session?.lastDocumentLeaf ?? this.lastDocumentLeaf);

    const recent = this.app.workspace.getMostRecentLeaf();
    if (eligible(recent) && this.leafIsVisible(recent) && this.leafViewIsLoaded(recent)) {
      remember(recent);
      return recent;
    }

    // At workspace startup Obsidian can report the first serialized tab as "most recent" while it
    // is still a deferred, hidden view. Prefer a visible/materialized document tab instead.
    let candidate: WorkspaceLeaf | null = null;
    let bestScore = -1;
    this.app.workspace.iterateAllLeaves((leaf) => {
      if (!eligible(leaf) || !this.leafIsVisible(leaf)) return;
      const score = (this.leafViewIsLoaded(leaf) ? 10 : 0) + (leaf === recent ? 2 : 0);
      if (score > bestScore) { candidate = leaf; bestScore = score; }
    });
    if (candidate) {
      remember(candidate);
      return candidate;
    }

    // Last-resort fallback for workspaces with no currently visible document tab.
    if (eligible(recent)) return recent;
    this.app.workspace.iterateAllLeaves((leaf) => {
      if (!candidate && eligible(leaf)) candidate = leaf;
    });
    if (candidate) remember(candidate);
    return candidate;
  }

  private fileForLeaf(leaf: WorkspaceLeaf | null): TFile | null {
    if (!leaf) return null;
    const loadedFile = this.loadedFileForLeaf(leaf);
    if (loadedFile) return loadedFile;

    const state = leaf.getViewState().state as { file?: unknown } | undefined;
    if (typeof state?.file !== "string") return null;
    return this.app.vault.getFileByPath(state.file);
  }

  private indexedUrlPathForLeaf(leaf: WorkspaceLeaf): string | null {
    const url = this.webViewerUrlForLeaf(leaf);
    if (!url) return null;
    const exact = this.index.get(url);
    if (exact?.url) return exact.path;
    const normalized = this.normalizedWebUrl(url);
    if (!normalized || normalized === url) return null;
    const normalizedPage = this.index.get(normalized);
    return normalizedPage?.url ? normalizedPage.path : null;
  }

  /** Resolve the newest still-live activation that K-Plex can actually represent. */
  private findRecentIndexedNavigationTarget(hostLeaf: WorkspaceLeaf): RecentIndexedNavigationTarget | null {
    this.validateLinkedDocumentLeaf();
    const hasActivationHistory = this.recentLeafHistory.length > 0;

    for (let index = this.recentLeafHistory.length - 1; index >= 0; index -= 1) {
      const leaf = this.recentLeafHistory[index];
      const file = this.fileForLeaf(leaf);
      if (file && (!this.isManagedSidecarLeaf(leaf) || this.sidecarLeaves.get(hostLeaf) === leaf) && this.index.get(file.path)) return { leaf, path: file.path, file };
      const path = this.indexedUrlPathForLeaf(leaf);
      if (path && (!this.isManagedSidecarLeaf(leaf) || this.sidecarLeaves.get(hostLeaf) === leaf)) return { leaf, path, file: null };
    }

    // Once explicit activation history exists, never replace its ordering with workspace iteration.
    // If no historical leaf maps to an indexed target, syncing is a no-op rather than selecting
    // whichever tab happens to be first in Obsidian's group/workspace traversal.
    if (hasActivationHistory) return null;

    const recent = this.app.workspace.getMostRecentLeaf();
    if (recent) {
      const file = this.fileForLeaf(recent);
      if (file && (!this.isManagedSidecarLeaf(recent) || this.sidecarLeaves.get(hostLeaf) === recent) && this.index.get(file.path)) return { leaf: recent, path: file.path, file };
      const path = this.indexedUrlPathForLeaf(recent);
      if (path && (!this.isManagedSidecarLeaf(recent) || this.sidecarLeaves.get(hostLeaf) === recent)) return { leaf: recent, path, file: null };
    }

    const fileLeaf = this.findRecentDocumentLeaf(hostLeaf);
    const file = this.fileForLeaf(fileLeaf);
    return fileLeaf && file && this.index.get(file.path)
      ? { leaf: fileLeaf, path: file.path, file }
      : null;
  }

  /** Find an existing workspace leaf that already displays the requested file, preferring the most-recent leaf when it matches. */
  private findOpenFileLeaf(file: TFile): WorkspaceLeaf | null {
    /** A Sidecar is also an open file tab; only graph surfaces must be excluded. */
    const matches = (leaf: WorkspaceLeaf | null): leaf is WorkspaceLeaf => {
      if (!leaf) return false;
      const type = leaf.getViewState().type;
      return type !== KPLEX_VIEW_TYPE && type !== KPLEX_SIDEPANEL_VIEW_TYPE
        && this.fileForLeaf(leaf)?.path === file.path;
    };
    const recent = this.app.workspace.getMostRecentLeaf();
    if (matches(recent)) return recent;

    let candidate: WorkspaceLeaf | null = null;
    this.app.workspace.iterateAllLeaves(/** Preserve workspace order when the recent tab does not match. */ (leaf) => {
      if (!candidate && matches(leaf)) candidate = leaf;
    });
    return candidate;
  }

  /** Report which explicit file-opening actions should be shown for a node on the current Obsidian form factor. */
  getFileOpenMenuState(file: TFile): { focusOpenTab: boolean; adjacentPane: boolean; popoutWindow: boolean } {
    const environment = readObsidianPresentationEnvironment();
    return {
      focusOpenTab: this.findOpenFileLeaf(file) !== null,
      adjacentPane: isGraphSplitCommandAvailable(environment),
      popoutWindow: isPopoutCommandAvailable(environment),
    };
  }

  /** Reveal a tab that already displays the file without creating another leaf. Returns false if no matching open tab remains. */
  async focusOpenFileTab(file: TFile): Promise<boolean> {
    const leaf = this.findOpenFileLeaf(file);
    if (!leaf) return false;
    this.lastDocumentLeaf = leaf;
    await this.app.workspace.revealLeaf(leaf);
    return true;
  }

  /** Open a file in a newly-created tab in the active tab group on every supported platform. */
  async openFileInNewTab(file: TFile): Promise<void> {
    let leaf: WorkspaceLeaf;
    try { leaf = this.app.workspace.getLeaf("tab"); }
    catch { leaf = this.app.workspace.getLeaf(true); }
    this.lastDocumentLeaf = leaf;
    await leaf.openFile(file, { active: true });
    await this.app.workspace.revealLeaf(leaf);
  }

  /** Open a central note in the visible main tab beneath a sidebar, excluding embedded views and owned Sidecars. */
  async openFileInMainTab(file: TFile): Promise<void> {
    if (this.unloading || this.app.vault.getFileByPath(file.path) !== file) return;
    this.validateLinkedDocumentLeaf();
    /** Main-root visibility identifies the current tab even when a sidebar owns keyboard focus. */
    const qualifies = (leaf: WorkspaceLeaf | null): leaf is WorkspaceLeaf => Boolean(leaf
      && leaf.getRoot() === this.app.workspace.rootSplit
      && this.isDocumentLeafCandidate(leaf) && this.leafIsVisible(leaf));
    let leaf: WorkspaceLeaf | null = this.app.workspace.getMostRecentLeaf(this.app.workspace.rootSplit);
    if (!qualifies(leaf)) leaf = null;
    for (let index = this.recentLeafHistory.length - 1; !leaf && index >= 0; index -= 1) {
      const candidate = this.recentLeafHistory[index];
      if (qualifies(candidate)) leaf = candidate;
    }
    if (!leaf) this.app.workspace.iterateRootLeaves(/** Prefer a visible native document/empty tab when activation history is unavailable. */ candidate => {
      if (!leaf && qualifies(candidate)) leaf = candidate;
    });
    if (!leaf) leaf = this.app.workspace.getLeaf("tab");
    this.lastDocumentLeaf = leaf;
    this.retirePassiveSidecarRequestsForLeaf(leaf);
    await leaf.openFile(file, { active: true });
    await this.app.workspace.revealLeaf(leaf);
  }

  /**
   * Share the outer anchor's allocation when pixel bases retained by a Sidecar
   * move leave a newly inserted native pane with no usable extent. Preserve
   * all other workspace branches and normal nonzero native split allocations.
   */
  private ensureAdjacentFileLeafSize(anchor: WorkspaceLeaf, leaf: WorkspaceLeaf): void {
    const anchorGroup = this.leafGroupElement(anchor);
    const leafGroup = this.leafGroupElement(leaf);
    const split = anchorGroup?.parentElement;
    if (!anchorGroup || !leafGroup || !split || leafGroup.parentElement !== split) return;
    const axis = this.splitAxis(split);
    if (!axis) return;
    const anchorExtent = anchorGroup.getBoundingClientRect()[axis];
    const leafExtent = leafGroup.getBoundingClientRect()[axis];
    if (leafExtent > 8 || anchorExtent <= 16) return;
    // The default flex basis is zero. Existing explicit bases can consume the
    // whole split, so give the new pane half the anchor's existing allocation.
    const sharedExtent = (anchorExtent + leafExtent) / 2;
    this.setWorkspaceBasis(anchorGroup, sharedExtent);
    this.setWorkspaceBasis(leafGroup, sharedExtent);
  }

  /** Open beyond this Plex's Sidecar pair, protecting ownership while split geometry settles. */
  async openFileInAdjacentPane(file: TFile, hostLeaf: WorkspaceLeaf): Promise<void> {
    const sidecar = this.availableSidecarLeaf(hostLeaf);
    const position = this.getSidecarPosition(hostLeaf);
    const alreadyMoving = this.sidecarMovingHosts.has(hostLeaf);
    if (sidecar) this.sidecarMovingHosts.add(hostLeaf);
    try {
      const leaf = createAdjacentFileLeaf(this.app.workspace, hostLeaf, sidecar, position);
      this.lastDocumentLeaf = leaf;
      await leaf.openFile(file, { active: true });
      await this.app.workspace.revealLeaf(leaf);
      await this.waitForWorkspaceLayout(hostLeaf);
      const anchor = sidecar && (position === "right" || position === "below") ? sidecar : hostLeaf;
      this.ensureAdjacentFileLeafSize(anchor, leaf);
    } finally {
      if (sidecar) {
        await this.waitForWorkspaceLayout(hostLeaf);
        if (!alreadyMoving) this.sidecarMovingHosts.delete(hostLeaf);
      }
    }
  }

  /** Open a file in a native desktop pop-out window and show localized feedback if the host rejects the request. */
  async openFileInPopout(file: TFile): Promise<void> {
    try {
      const leaf = this.app.workspace.getLeaf("window");
      this.lastDocumentLeaf = leaf;
      await leaf.openFile(file, { active: true });
      await this.app.workspace.revealLeaf(leaf);
    } catch {
      new Notice(this.translator("notice.popoutUnavailable"), 2200);
    }
  }

  /** Read one native view's pinned association without adopting another Plex's target. */
  isDocumentLeafLinked(hostLeaf: WorkspaceLeaf): boolean {
    this.validateLinkedDocumentLeaf(hostLeaf);
    return Boolean(this.documentSession(hostLeaf)?.linkedDocumentLeaf);
  }

  /** Resolve the current canonical file on this view's pinned native leaf. */
  getLinkedDocumentFile(hostLeaf: WorkspaceLeaf): TFile | null {
    this.validateLinkedDocumentLeaf(hostLeaf);
    return this.fileForLeaf(this.documentSession(hostLeaf)?.linkedDocumentLeaf ?? null);
  }

  /** Describe only this view's native destination, including non-file Web Viewer tabs. */
  getLinkedDocumentLeafLabel(hostLeaf: WorkspaceLeaf): string | null {
    this.validateLinkedDocumentLeaf(hostLeaf);
    const leaf = this.documentSession(hostLeaf)?.linkedDocumentLeaf;
    return leaf ? this.getLinkedDocumentFile(hostLeaf)?.basename ?? leaf.getDisplayText() : null;
  }

  /** Missing or retired explicit owners are inert, never another view's inherited mode. */
  getDocumentSyncMode(hostLeaf: WorkspaceLeaf): DocumentSyncMode {return this.documentSession(hostLeaf)?.preferences.documentSyncMode ?? "off";}

  isStartupInitializing(): boolean { return this.startupInitializing; }

  /**
   * Claim the one-time startup indexing guidance bubble for the first visible Plex.
   *
   * The claim is persisted immediately, so after the guidance has appeared once it never returns
   * on later Obsidian sessions. Normal runtime re-indexing never opens startup guidance either.
   */
  claimStartupIndexInfoBubble(): boolean {
    if (
      this.startupIndexInfoBubbleClaimed
      || this.settings.startupIndexInfoBubbleSeen
      || this.initialIndexComplete
      || this.getIndexStatus().upToDate
    ) return false;
    this.startupIndexInfoBubbleClaimed = true;
    this.settings.startupIndexInfoBubbleSeen = true;
    void this.saveSettings(false, false);
    return true;
  }

  /** Resolve current intent through this native view; the existing Sidecar map remains authoritative. */
  private documentSyncTargetLeaf(hostLeaf: WorkspaceLeaf): WorkspaceLeaf | null {
    this.validateLinkedDocumentLeaf(hostLeaf);
    const session = this.documentSession(hostLeaf);
    if (!session) return null;
    if (session.preferences.documentSyncMode === "pinned") return session.linkedDocumentLeaf;
    if (session.preferences.documentSyncMode === "recent") return this.findRecentDocumentLeaf(hostLeaf);
    return null;
  }

  /** Menu eligibility performs native identity lookup only. */
  hasDocumentSyncTarget(hostLeaf: WorkspaceLeaf): boolean {return this.documentSyncTargetLeaf(hostLeaf) !== null;}

  private leafContainerElement(leaf: WorkspaceLeaf): HTMLElement | null {
    // WorkspaceLeaf.containerEl is not part of the stable public type surface. Keep the compatibility
    // bridge isolated and fall back to the view container on older/non-standard leaves.
    const bridged = leaf as WorkspaceLeaf & { containerEl?: HTMLElement };
    return bridged.containerEl?.isConnected ? bridged.containerEl : leaf.view?.containerEl ?? null;
  }

  private clearLinkedLeafHighlight(element: HTMLElement): void {
    const pending = this.linkedLeafHighlightTimers.get(element);
    if (pending) pending.viewWindow.clearTimeout(pending.timer);
    this.linkedLeafHighlightTimers.delete(element);
    element.classList.remove("kplex-linked-leaf-alert");
  }

  private flashDocumentLeaf(leaf: WorkspaceLeaf): void {
    const element = this.leafContainerElement(leaf);
    if (!element) return;
    const viewWindow = element.ownerDocument.defaultView ?? window;
    this.clearLinkedLeafHighlight(element);

    // Appearance stays entirely in styles.css and therefore inherits the active Obsidian theme.
    element.classList.add("kplex-linked-leaf-alert");
    const timer = viewWindow.setTimeout(() => this.clearLinkedLeafHighlight(element), 2000);
    this.linkedLeafHighlightTimers.set(element, { viewWindow, timer });
  }

  /** Reveal the captured destination only; retired completions cannot highlight a replacement view. */
  async showLinkedDocumentLeaf(hostLeaf: WorkspaceLeaf): Promise<boolean> {
    const session = this.documentSession(hostLeaf), leaf = this.documentSyncTargetLeaf(hostLeaf);
    if (!session || !leaf || !this.leafIsAttached(leaf)) return false;
    await this.app.workspace.revealLeaf(leaf);
    if (this.documentSession(hostLeaf) !== session || session.disposed) return false;
    this.flashDocumentLeaf(leaf);
    return true;
  }

  /** Outward passive navigation is enabled independently for this view. */
  private syncKplexToLeafEnabled(hostLeaf: WorkspaceLeaf): boolean {return this.getDocumentSyncMode(hostLeaf) !== "off";}
  /** Inward observations share this view's effective mode, never mutable global defaults. */
  private syncLeafToKplexEnabled(hostLeaf: WorkspaceLeaf): boolean {return this.getDocumentSyncMode(hostLeaf) !== "off";}

  /** Flush the exact native Markdown destinations before Elastic updates attention or its history. */
  async prepareElasticDocumentNavigation(host: WorkspaceLeaf, incoming: GraphPage, syncLinked: boolean): Promise<boolean> {
    const owner = this.documentSession(host);
    if (!owner || owner.disposed) return false;
    const linked = syncLinked && this.syncKplexToLeafEnabled(host) ? this.documentSyncTargetLeaf(host) : null;
    const sidecar = this.sidecarLeaves.get(host);
    for (const leaf of new Set([linked, sidecar])) {
      const view = leaf?.view;
      if (!(view instanceof MarkdownView) || !view.file || view.file === incoming.file || view.getMode() !== "source") continue;
      const file = view.file;
      try {await view.save();}
      catch {new Notice(this.translator("actions.editor-save-failed")); return false;}
      if (this.documentSession(host) !== owner || owner.disposed || leaf?.view !== view || view.file !== file
        || this.app.vault.getFileByPath(file.path) !== file) return false;
    }
    return this.documentSession(host) === owner && !owner.disposed;
  }

  /** Follow an eligible native file, excluding a known superseded passive Sidecar echo; explicit opens retire that lease. */
  shouldFollowDocumentFile(file: TFile, hostLeaf: WorkspaceLeaf, sourceLeaf?: WorkspaceLeaf): boolean {
    const session = this.documentSession(hostLeaf);
    if (!session || this.startupInitializing || !this.syncLeafToKplexEnabled(hostLeaf)) return false;
    const suppression = session.suppression;
    if (suppression && Date.now() >= suppression.until) session.suppression = null;
    else if (suppression?.path === file.path) return false;
    const leaf = this.documentSyncTargetLeaf(hostLeaf);
    if (!leaf || sourceLeaf && sourceLeaf !== leaf || isEmbeddedMarkdownLeaf(leaf) || this.fileForLeaf(leaf) !== file) return false;
    const request = this.passiveSidecarSyncRequests.get(hostLeaf);
    if (request?.leaf === leaf && request.pending && request.file !== file
      && (request.nativeFile === file || request.previousNativeFile === file)) return false;
    return this.app.vault.getFileByPath(file.path) === file;
  }

  /** Reacquire the eligible linked native file on sidebar reveal without requiring that sidebar to lose focus. */
  getDocumentFollowFile(hostLeaf: WorkspaceLeaf): TFile | null {const leaf=this.documentSyncTargetLeaf(hostLeaf);const file=this.fileForLeaf(leaf);return file&&this.shouldFollowDocumentFile(file,hostLeaf,leaf??undefined)?file:null;}

  /** Retain the exact native source and ownership epoch while a followed file awaits publication. */
  captureDocumentFollow(file: TFile, hostLeaf: WorkspaceLeaf): DocumentFollowIntent | null {
    const session = this.documentSession(hostLeaf), leaf = this.documentSyncTargetLeaf(hostLeaf);
    return session && leaf && this.shouldFollowDocumentFile(file, hostLeaf, leaf) ? {file, leaf, revision: session.revision} : null;
  }

  /** Admit an exact native URL even before catalog publication, excluding older open echoes. */
  getDocumentFollowUrl(hostLeaf: WorkspaceLeaf, sourceLeaf: WorkspaceLeaf): {path: string | null; url: string} | null {
    if (this.startupInitializing || !this.documentSession(hostLeaf) || !this.syncLeafToKplexEnabled(hostLeaf)) return null;
    const leaf = this.documentSyncTargetLeaf(hostLeaf);if (!leaf || leaf !== sourceLeaf || isEmbeddedMarkdownLeaf(leaf)) return null;
    const url = this.webViewerUrlForLeaf(leaf), path = this.indexedUrlPathForLeaf(leaf);if (!url) return null;
    const request = this.passiveSidecarSyncRequests.get(hostLeaf);
    if (request?.leaf === leaf && request.pending && request.url !== url && (request.nativeUrl === url || request.previousNativeUrl === url)) return null;
    return {path, url};
  }

  /** Resolve/create a native destination only for an existing explicit owner. */
  private targetNoteLeaf(hostLeaf: WorkspaceLeaf, createIfMissing = true): WorkspaceLeaf | null {
    const session = this.documentSession(hostLeaf);
    if (!session) return null;
    if (session.preferences.documentSyncMode === "pinned") return session.linkedDocumentLeaf;
    return this.findRecentDocumentLeaf(hostLeaf) ?? (createIfMissing ? this.app.workspace.createLeafBySplit(hostLeaf, "vertical", false) : null);
  }

  /** Pin the recent tab explicitly; any deliberate open supersedes its older passive completion. */
  async relinkDocumentLeafToMostRecent(hostLeaf: WorkspaceLeaf, page?: GraphPage): Promise<void> {
    const session = this.documentSession(hostLeaf);
    if (!session) return;
    this.deleteSidecarOwner(hostLeaf);
    session.linkedDocumentLeaf = null;
    await this.setDocumentSyncMode(hostLeaf, "pinned", page);
  }

  /** Change native follow ownership. Releasing a managed companion preserves its displayed document;
   * ordinary link opt-in retains its initial synchronization and pinning retires older passive work. */
  async setDocumentSyncMode(hostLeaf: WorkspaceLeaf, mode: DocumentSyncMode, page?: GraphPage): Promise<TFile | null> {
    const session = this.documentSession(hostLeaf);
    if (!session) return null;
    const releasingSidecar = mode !== "pinned" && this.sidecarLeaves.has(hostLeaf);
    session.retire();
    this.passiveSidecarSyncRequests.delete(hostLeaf);
    session.preferences.documentSyncMode = mode;
    if (mode !== "pinned") {
      this.deleteSidecarOwner(hostLeaf);
      session.linkedDocumentLeaf = null;session.targetId = null;session.preferences.sidecarOpen = false;
    } else {
      const candidate = session.linkedDocumentLeaf ?? this.findRecentDocumentLeaf(hostLeaf) ?? this.app.workspace.createLeafBySplit(hostLeaf, "vertical", false);
      session.linkedDocumentLeaf = candidate;session.lastDocumentLeaf = candidate;
      session.targetId = nativeLeafId(this.app.workspace, candidate);
      session.preferences.sidecarOpen = this.sidecarLeaves.get(hostLeaf) === candidate;
    }
    session.persist();
    this.notifySidecar();
    // Releasing ownership leaves the document/editor untouched; later Recent navigation uses
    // its ordinary follow path. An ordinary link opt-in still performs its existing initial sync.
    if (page && mode !== "off" && !releasingSidecar) await this.syncPageToDocumentLeaf(page, hostLeaf);
    return null;
  }

  /** Retain the legacy boolean facade while requiring its explicit native owner. */
  async setDocumentLeafLinked(hostLeaf: WorkspaceLeaf, linked: boolean, page?: GraphPage): Promise<void> {await this.setDocumentSyncMode(hostLeaf, linked ? "recent" : "off", page);}

  /** Explicitly synchronize the recent tab, retiring older passive work on that destination. */
  async syncMostRecentTabWithKplex(page: GraphPage, hostLeaf: WorkspaceLeaf): Promise<void> {
    const session = this.documentSession(hostLeaf);
    if (!session || !page.file && !page.url || page.url && isObsidianUri(page.url)) return;
    const leaf = this.findRecentDocumentLeaf(hostLeaf) ?? this.app.workspace.createLeafBySplit(hostLeaf, "vertical", false);
    session.lastDocumentLeaf = leaf;
    await this.syncSidecarToPage(hostLeaf, page, leaf, {active: false});
  }

  /** One-shot inward sync uses normal activation in exactly the chosen Plex, including known URLs. */
  async syncKplexWithMostRecentTab(hostLeaf: WorkspaceLeaf): Promise<TFile | null> {
    if (!this.documentSession(hostLeaf)) return null;
    const target = this.findRecentIndexedNavigationTarget(hostLeaf);
    if (!target) return null;
    this.notifyNavigation(target.path, hostLeaf);
    return target.file;
  }

  /** Explicit document display shares the native queue, retaining the caller's Plex. */
  async showPageInDocumentLeaf(page: GraphPage, hostLeaf: WorkspaceLeaf): Promise<void> {await this.syncMostRecentTabWithKplex(page, hostLeaf);}

  /**
   * Follow the Plex center into its linked destination only when the exact file differs.
   * Same-file representation changes are observations, not reopening requests. Explicit Open
   * and one-shot synchronization use their existing independent methods and remain unconditional.
   * Managed companions and ordinary targets share the existing native-open queue. Its captured
   * view, destination, ownership epoch and canonical file fence every awaited completion.
   */
  async syncPageToDocumentLeaf(page: GraphPage, hostLeaf: WorkspaceLeaf): Promise<void> {
    if (this.unloading || !this.documentSession(hostLeaf) || !this.syncKplexToLeafEnabled(hostLeaf) || !page.file && !page.url
      || page.url && isObsidianUri(page.url)
      || page.file && this.app.vault.getFileByPath(page.file.path) !== page.file) return;
    // Passive following must never manufacture native tabs/splits or move focus. Explicit
    // sync/open actions own creation; a recent-mode canvas with no document simply stays put.
    const leaf = this.targetNoteLeaf(hostLeaf, false);
    if (!leaf || !this.leafIsAttached(leaf)) return;
    const session = this.documentSession(hostLeaf);
    if (session && !this.leafDisplaysPage(leaf, page)) session.lastDocumentLeaf = leaf;
    await this.syncSidecarToPage(hostLeaf, page, leaf);
  }

  /**
   * Compare a native destination with its exact canonical target, without inferring identity from
   * a graph NodeId or enforcing a Markdown/drawing representation. Deferred leaves retain the
   * existing file-state lookup; URLs and genuinely empty pages use their native view identities.
   */
  private leafDisplaysPage(leaf: WorkspaceLeaf, page: DocumentTarget, youtubePlayer = false): boolean {
    if (page.file) return this.app.vault.getFileByPath(page.file.path) === page.file
      && this.fileForLeaf(leaf) === page.file;
    if (page.url) return this.webViewerUrlForLeaf(leaf) === page.url
      && (!youtubePlayer || leaf.getViewState().type === KPLEX_YOUTUBE_VIEW_TYPE);
    return leaf.getViewState().type === "empty";
  }

  /** Native removal is passive. Never send it through explicit navigation or Sidecar synchronization. */
  subscribeFolderDeletion(listener: (folder: string, started: number) => void): () => void {
    this.folderDeletionListeners.add(listener);
    return () => this.folderDeletionListeners.delete(listener);
  }

  subscribeNavigation(listener: (path: string, hostLeaf?: WorkspaceLeaf, reroot?: boolean) => void): () => void {
    this.navigationListeners.add(listener);
    return () => this.navigationListeners.delete(listener);
  }

  /** Notify existing navigation consumers while retaining only a path-free request boundary. */
  private notifyNavigation(path: string, hostLeaf?: WorkspaceLeaf, reroot = false): void {
    this.supportEvents.record("navigation-request", { category: "navigation" });
    for (const listener of this.navigationListeners) listener(path, hostLeaf, reroot);
  }

  /**
   * Capture bounded retained facts and start copying in the original toolbar gesture. Each optional
   * diagnostic owner fails independently to unavailable; raw exceptions never enter the report.
   * The modal previews exactly these bytes and is retired with its captured surface or plugin.
   */
  private captureDiagnosticJson(owner: Window, surfaceId?: string): string {
    const indexingActivity = this.captureIndexingActivity();
    let indexReport: unknown = null;
    let startup: unknown = null;
    try {
      if (this.index) indexReport = captureIndexDiagnostics(this.index, () => this.getIndexDiagnosticsStatus(), this.manifest.version);
    } catch { /* Partial startup/cache failures remain explicit unavailable facts, never raw errors. */ }
    try { startup = this.getStartupDiagnostics(); } catch { /* Report remains available without this optional owner. */ }
    let formFactor: unknown = null;
    let locale: unknown = null;
    try { formFactor = readObsidianPresentationEnvironment(owner).device; } catch { /* Optional evidence can be unavailable during window teardown. */ }
    try { locale = getLanguage(); } catch { /* A missing host locale must not disable issue reporting. */ }
    const host = this.actionHostLeaf(surfaceId);
    return createDiagnosticJson({
      capturedAt: new Date().toISOString(), indexReport, startup, session: this.supportEvents.snapshot(),
      identity: {manifestVersion: this.manifest.version,
        buildId: typeof __KPLEX_BUILD_ID__ === "string" ? __KPLEX_BUILD_ID__ : "source-archive"},
      indexingHistory: this.indexingHistory?.snapshot(),
      environment: {
        ...readSupportCustomizations(this.app),
        pluginVersion: this.manifest.version, obsidianApiVersion: apiVersion,
        operatingSystem: Platform.isIosApp ? "ios" : Platform.isAndroidApp ? "android" : Platform.isMacOS ? "macos" : Platform.isWin ? "windows" : Platform.isLinux ? "linux" : "unknown",
        formFactor, locale,
        theme: owner.document.body.classList.contains("theme-dark") ? "dark" : owner.document.body.classList.contains("theme-light") ? "light" : "unavailable",
        surfaceKind: host?.view instanceof KplexSidepanelView ? "sidepanel" : host ? (owner === window ? "tab" : "popout") : "unavailable",
      },
      indexingPreferences: {
        indexingMode: this.index?.isOnDemandMode() ? "on-demand" : this.startupIndexPolicy.mode, urlIndexingMode: this.settings?.urlIndexingMode,
        indexingThrottle: this.settings?.indexingThrottle,
        backgroundIndexingEffort: this.settings?.backgroundIndexingEffort,
        excalidrawFitOnNodeOpen: this.settings?.excalidrawFitOnNodeOpen,
      },
    }, indexingActivity);
  }

  /** Preserve synchronous capture and clipboard initiation before the native modal opens. */
  reportBug(origin?: HTMLElement, surfaceId?: string): void {
    if (this.unloading) return;
    const owner = origin?.ownerDocument.defaultView ?? window.activeWindow ?? window;
    const report = wrapDiagnosticJson(this.captureDiagnosticJson(owner, surfaceId));
    const session = new SupportClipboardSession(report, /** Capture only this toolbar's actual native clipboard owner. */ text => owner.navigator.clipboard.writeText(text));
    session.copy(); // Must precede native UI creation and every await on mobile clipboard paths.
    const registration = surfaceId ? this.actionSurfaceHosts.get(surfaceId) : undefined;
    let dialog: SupportReportModal | null = null;
    try {
      dialog = new SupportReportModal(this.app, session, this.translator, /** Native dismissal releases this exact plugin lifetime's dialog. */ () => { if (dialog) this.actionDialogs.delete(dialog); });
      this.actionDialogs.set(dialog, { surfaceId, generation: registration?.generation });
      dialog.open();
    } catch (error) {
      session.dispose();
      dialog?.close();
      if (dialog) this.actionDialogs.delete(dialog);
      throw error;
    }
  }

  subscribeSearchFocus(hostLeaf: WorkspaceLeaf, listener: () => void): () => void {
    this.searchFocusListeners.set(hostLeaf, listener);
    return () => {
      if (this.searchFocusListeners.get(hostLeaf) === listener) this.searchFocusListeners.delete(hostLeaf);
    };
  }

  private isKplexLeaf(leaf: WorkspaceLeaf | null | undefined): leaf is WorkspaceLeaf {
    if (!leaf) return false;
    const type = leaf.getViewState().type;
    return type === KPLEX_VIEW_TYPE || type === KPLEX_SIDEPANEL_VIEW_TYPE;
  }

  private searchTargetLeaf(): WorkspaceLeaf | null {
    const recent = this.app.workspace.getMostRecentLeaf();
    if (this.isKplexLeaf(recent) && this.searchFocusListeners.has(recent)) return recent;

    const mounted = [...this.searchFocusListeners.keys()].filter((leaf) => this.leafIsAttached(leaf));
    return mounted.find((leaf) => this.leafIsVisible(leaf)) ?? mounted[0] ?? null;
  }

  requestSearchFocus(hostLeaf?: WorkspaceLeaf): boolean {
    const target = hostLeaf && this.searchFocusListeners.has(hostLeaf) ? hostLeaf : this.searchTargetLeaf();
    if (!target) return false;
    const listener = this.searchFocusListeners.get(target);
    if (!listener) return false;
    listener();
    return true;
  }

  /** Existing source-event revision; collection must not mistake a yielding rescan for an atomic read. */
  getIndexSourceRevision(): number {
    return this.indexDirtyRevision;
  }

  /** Capture passive scalar health once; optional owners fail independently without admitting work. */
  captureIndexingActivity(): IndexingActivityCapture | null {
    let facts: ReturnType<GraphIndex["getIndexingActivityFacts"]> | undefined;
    try { facts = this.index?.getIndexingActivityFacts?.(); }
    catch { /* The retained recorder remains usable if optional health is unavailable. */ }
    try {
      return this.startupDiagnostics?.captureActivity?.(facts?.mode, facts?.urls, facts?.pacing,
        typeof __KPLEX_BUILD_ID__ === "string" ? __KPLEX_BUILD_ID__ : "source-archive", ...(facts?.current ?? [])) ?? null;
    } catch { return null; }
  }

  /** Copy one fresh passive capture through the invoking native window's clipboard owner. */
  private async copyIndexDiagnostics(): Promise<void> {
    const owner = window.activeWindow ?? window;
    try {
      const report = this.captureDiagnosticJson(owner);
      await owner.navigator.clipboard.writeText(report);
      new Notice(this.translator("notice.indexDiagnosticsCopied"));
    } catch (error) {
      console.error("K-Plex could not copy index diagnostics", error);
      new Notice(this.translator("notice.indexDiagnosticsCopyFailed"));
    }
  }

  /** Never enumerate Markdown files merely to build a clipboard report. */
  private getIndexDiagnosticsStatus(): {
    upToDate: boolean;
    phase: string;
    incompleteReason?: string;
    indexedFiles: number;
    totalFiles: number | null;
  } {
    return this.computeIndexStatusFacts(this.cachedMarkdownFileCount, false);
  }

  /** Aggregate readiness without scheduling. A retry can supersede an incomplete startup label
   * while only successful adoption can restore readiness. Only product reads record that milestone. */
  private computeIndexStatusFacts(totalFiles: number | null, recordReadiness = true): {
    upToDate: boolean;
    incompleteReason?: string;
    phase: "ready" | "loading-cache" | "preparing" | "checking-cache" | "indexing" | "saving-cache" | "updating" | "incomplete" | "deferred";
    indexedFiles: number;
    totalFiles: number | null;
  } {
    if (this.indexPreparationAdmitted === false) {
      const awaitingView = !this.startupIndexPolicy.beforeView && !this.indexViewOpened && !this.explicitIndexPreparationRequested;
      return {upToDate: false, phase: awaitingView ? "deferred" : "preparing", indexedFiles: 0, totalFiles};
    }
    const loadingCache = this.index.hasPendingSnapshotHydration();
    const compiling = Boolean(this.index.getActiveGraphBuildPhase?.());
    const waitingMetadata = this.index.isWaitingForMetadata?.();
    const pendingSources = this.index.hasPendingSourceAuthority?.();
    const sourceIncomplete = this.index.isSourceValidationIncomplete?.();
    const semanticPreparing = this.index.hasPendingSemanticPreparation();
    const startupIncomplete = !this.initialIndexComplete && this.initialSourceIndexIncomplete;
    const interrupted = this.indexDirty && this.incompleteAutomaticBuild?.index === this.index
      && !this.rebuildTask && this.rebuildTimer === null && !pendingSources && !waitingMetadata && !compiling
      && !this.index.hasActiveSourcePreparation?.() && !this.index.hasActiveSemanticPreparation?.()
      && this.isAutomaticBuildRetryBlocked(this.index);
    // Keep the first blocker without rerunning the probes or retaining a path or host error.
    const semanticIncomplete = semanticPreparing && !this.index.hasActiveSemanticPreparation?.() && !this.index.hasActiveSourcePreparation?.()
      ? "semantic-scope" : this.index.getSearchVocabularyFailure?.() ? "search-vocabulary"
        : this.index.hasUnavailableLocalCounts?.() ? "local-counts"
          : startupIncomplete && !this.index.hasActiveSourcePreparation?.() ? "startup" : undefined;
    const upToDate = (this.initialIndexComplete || this.index.isOnDemandMode() && this.index.hasLocalBaseline())
      && !this.indexDirty
      && this.rebuildTask === null
      // The interval or a visible writer can settle a queued edit first. A debounce without
      // dirty work is inert and its later no-op callback does not publish another status.
      && !loadingCache
      && !compiling
      && !waitingMetadata
      && !pendingSources && !sourceIncomplete
      && !semanticPreparing
      && !startupIncomplete && !semanticIncomplete
      && !this.index.hasPendingSearchVocabulary();
    if (upToDate && recordReadiness) this.startupDiagnostics?.finish();
    const compiledFiles = this.index.getBuildProgress?.()?.processed ?? this.index.indexedMarkdownFileCount();
    const indexedFiles = totalFiles === null
      ? compiledFiles
      : upToDate && !this.index.isOnDemandMode() ? totalFiles : Math.min(totalFiles, compiledFiles);
    const phase = upToDate
      ? "ready"
      : loadingCache
        ? "loading-cache"
        : this.index.isCheckpointSaving()
          ? "saving-cache"
        : compiling
          ? "indexing"
          : interrupted || sourceIncomplete || semanticIncomplete && !waitingMetadata && !pendingSources && this.rebuildTimer === null && (startupIncomplete || !this.indexDirty)
            ? "incomplete"
          : !this.initialIndexComplete && this.index.size > 0 && this.index.hasIncrementalRestorePatch()
            ? "checking-cache"
            : !this.initialIndexComplete
              ? "preparing"
              : "updating";
    if (phase === "incomplete") {
      const incompleteReason = interrupted ? "build-interrupted" : sourceIncomplete ? "source-validation" : semanticIncomplete;
      return {upToDate, phase, indexedFiles, totalFiles, incompleteReason};
    }
    return { upToDate, phase, indexedFiles, totalFiles };
  }

  /**
   * Report graph/search readiness and actual optional URL progress without scheduling work.
   * A zero URL total is unknown during preparation: report restored note counts when available
   * rather than implying a completed empty scan. Discovery totals apply once the inventory is known.
   * After graph hydration, an unfinished startup source pass keeps its existing measured progress;
   * a restarted check names its actual attempt and reason alongside each phase's own counts.
   * Compilation, saving, URL work, local mode and settled outcomes retain their own labels.
   * Effective effort describes optional work; initial preparation and admitted saves retain full pace.
   */
  getIndexStatus(): {
    upToDate: boolean;
    activeWork: boolean;
    /** A terminal failure may affect optional work independently of graph readiness. */
    hasIssue?: boolean;
    cacheSavePending: boolean;
    effortPercent: number;
    /** Percentage for the first labelled activity only, never a whole-startup estimate. */
    progressPercent?: number;
    phase: "ready" | "loading-cache" | "preparing" | "checking-cache" | "indexing" | "saving-cache" | "updating" | "incomplete" | "deferred";
    label: string;
    indexedFiles: number;
    totalFiles: number;
  } {
    // Progressive publication can notify frequently in large vaults. Cache the vault-wide total
    // between lifecycle changes so status rendering remains O(1) instead of repeatedly allocating
    // the complete Markdown-file list for every published batch.
    const totalFiles = this.indexPreparationAdmitted ? this.cachedMarkdownFileCount ??= filterIndexFiles(this.app, this.app.vault.getMarkdownFiles()).length : 0;
    const facts = this.computeIndexStatusFacts(totalFiles);
    const { phase, indexedFiles } = facts;
    const failure = phase === "incomplete" ? this.index.getSemanticPreparationFailure?.() : null;
    const searchFailure = phase === "incomplete" && !failure ? this.index.getSearchVocabularyFailure?.() : null;
    const aliasProgress = phase === "updating" ? this.index.getUrlAliasUpgradeProgress?.() : null;
    const urlProgress = this.index.getUrlIndexProgress();
    const buildProgress = phase === "indexing" ? this.index.getBuildProgress?.() : null;
    const buildStage = phase === "indexing" ? this.index.getActiveGraphBuildPhase?.() : null;
    const sourceActive = this.index.hasActiveSourcePreparation?.();
    const waitingMetadata = phase !== "deferred" && this.index.isWaitingForMetadata?.();
    const patching = phase === "updating" && this.index.isBuilding?.();
    // A previous graph can remain visible during a rebuild. Its file count says nothing about
    // the new compiler's structural pass. Once notes start, keep that pass's own denominator.
    const buildTotal = buildProgress?.total ?? totalFiles;
    const buildDone = buildProgress?.processed ?? (buildStage === "notes" ? 0 : indexedFiles);
    let progressPercent: number | undefined;
    const buildLabel = phase !== "indexing" ? null
      : buildStage === "structure" ? this.translator("index.preparingStructure")
      : buildStage === "host-links" ? this.translator("index.preparingLinks")
      : buildStage === "foreground-preview" ? this.translator("index.startupPreview")
      : buildStage === "body-prewarm" ? this.translator("index.preparingBodies")
      : buildStage === "publication" ? this.translator("index.startupPromotion")
      : buildStage === "presentation" || buildProgress?.stage === "presentation" ? this.translator("index.startupSearch")
      : buildStage === "verify-structure" || buildStage === "relationships" || buildStage === "bind-graph"
        || buildProgress?.stage === "relationships" ? this.translator("index.startupResolution")
      : null;
    const urlLabel = urlProgress.active
      ? urlProgress.total === 0
        ? urlProgress.restored > 0
          ? this.translator("indexing.urlsRestoring", { restored: urlProgress.restored })
          : this.translator("indexing.urlsPreparing")
        : this.translator("indexing.urlsProgress", { processed: urlProgress.processed, total: urlProgress.total })
      : urlProgress.failed
        ? this.translator("indexing.urlsIncomplete")
        : null;
    const label = phase === "deferred" ? this.translator("indexing.deferred")
      : phase === "incomplete" && this.indexDirty && this.incompleteAutomaticBuild?.index === this.index
      ? this.translator("index.buildInterrupted")
      : phase === "incomplete" && (this.index.isSourceValidationIncomplete?.()
        || !failure && !this.initialIndexComplete && this.initialSourceIndexIncomplete)
      ? this.translator("index.statusStartupIncomplete")
      : this.index.isOnDemandMode() && ["ready", "preparing", "updating", "indexing", "incomplete"].includes(phase)
      ? this.translator(phase === "ready" ? "indexing.localReady" : phase === "incomplete" ? "indexing.localUnavailable" : "indexing.localPreparing")
      : searchFailure
      ? this.translator("index.statusSearchIncomplete")
      : aliasProgress
        ? aliasProgress.phase === "repair" && aliasProgress.total !== null
          ? this.translator("index.statusUpdatingSearchAliases", { processed: aliasProgress.processed, total: aliasProgress.total })
          : this.translator("index.statusUpdatingSearchVocabulary")
      : phase === "incomplete"
      ? this.translator(failure && /budget|limit/.test(failure) ? "index.statusRelationshipLimit" : "index.statusRelationshipIncomplete")
      : phase === "ready"
      ? this.translator("index.statusReady")
      : phase === "loading-cache"
        ? this.translator("index.statusLoadingCache")
        : phase === "preparing"
          ? this.translator("index.statusPreparing")
          : phase === "checking-cache"
            ? this.translator("index.statusCheckingCache")
            : phase === "indexing"
              ? buildLabel ?? (this.index.isBuilding?.() && buildTotal > 0
                ? this.translator("index.startupNotesProgress", {activity: this.translator("index.startupSemantics"),
                  processed: buildDone.toLocaleString(), total: buildTotal.toLocaleString(),
                  percent: Math.min(100, Math.floor(buildDone * 100 / buildTotal))})
                : this.translator("index.statusIndexingProgress", { indexed: indexedFiles, total: totalFiles }))
              : phase === "saving-cache"
                ? this.translator("index.statusSavingCache")
              : patching || this.index.hasActiveSemanticPreparation?.()
                ? this.translator("index.applyingChanges")
              : this.indexDirty && !this.rebuildTask
                ? this.translator("index.changesQueued")
              : this.index.hasPendingSourceAuthority?.()
                ? this.translator("index.waitingValidation")
              : this.index.hasPendingSearchVocabulary?.()
                ? this.translator("index.statusUpdatingSearchVocabulary")
              : this.translator("index.statusUpdating");
    // Frequent status updates need phase progress only. Leave timing copies to explicit diagnostics.
    const hydration = this.index.getSnapshotHydrationDiagnostics?.(false);
    const sourceProgress = phase !== "deferred" && !waitingMetadata && !this.index.isOnDemandMode() && sourceActive
      ? this.startupDiagnostics?.progress("source", true) : null;
    const retry = sourceProgress ? this.startupDiagnostics?.sourceRetry?.() : null;
    const hydrationProgress = phase === "loading-cache" && hydration?.phase !== "source-authority"
      ? this.startupDiagnostics?.progress("hydration") : null;
    const activityKeys = {
      "metadata": "index.startupMetadata", "preview": "index.startupPreview", "source-authority": "index.startupSourceAuthority",
      "source-inventory": "index.startupInventory", "source-coordinates": "index.startupInventory", "dependency-upgrade-validation": "index.startupDependencies",
      "host-metadata-comparison": "index.startupHostComparison", "host-retired-owner-check": "index.startupRetiredOwners",
      "source-reconciliation": "index.startupChecking", "source-retired-owner-check": "index.startupRetiredOwners",
      "dependency-completion": "index.startupDependencyCompletion", "dependency-final-validation": "index.startupDependencyCompletion",
      "resolution-reconciliation": "index.startupResolution", "requested-semantics": "index.startupSemantics",
      "node-vocabulary": "index.startupVocabulary", "pages": "index.startupPages", "file-rebind": "index.startupFiles",
      "relations": "index.startupRelations", "preview-search": "index.startupSearch", "evidence": "index.startupEvidence",
      "resolve": "index.startupResolution", "authoritative-search": "index.startupSearch", "promote": "index.startupPromotion",
    } as const;
    /** Each active lane has its own unit and lifetime. Do not mix cache records with source totals. */
    const describe = (progress: typeof sourceProgress): string | null => {
      if (!progress) return null;
      // An interrupted verification can repeat with no note edits. Only the ordinary follow-up
      // pass should suggest that there are pending changes to process.
      const key = progress.phase === "source-reconciliation" && progress.pass > 1 && !retry
        ? "index.startupRechecking" : activityKeys[progress.phase as keyof typeof activityKeys];
      if (!key) return null;
      const activity = this.translator(key);
      return progress.total !== null && progress.total > 0
        ? this.translator("index.startupNotesProgress", { activity, processed: progress.processed.toLocaleString(),
          total: progress.total.toLocaleString(), percent: Math.min(100, Math.floor(progress.processed * 100 / progress.total)) })
        : progress.processed > 0
          ? this.translator("index.startupRecordsProgress", { activity, processed: progress.processed.toLocaleString() }) : activity;
    };
    const sourceLabel = waitingMetadata ? this.translator("index.waitingMetadata") : describe(sourceProgress);
    const hydrationLabel = describe(hydrationProgress);
    const graphLabel = hydrationLabel ?? label;
    const showGraph = !sourceLabel || phase === "indexing" || phase === "saving-cache" || Boolean(hydrationLabel)
      || Boolean(failure || searchFailure || aliasProgress);
    const labels = showGraph ? [graphLabel] : [];
    if (sourceLabel) {
      labels.push(sourceLabel);
      if (retry) labels.push(this.translator(retry.reason === "scope-changed" ? "index.retryVaultChanged"
        : retry.reason === "metadata" ? "index.retryMetadata" : "index.retryIncomplete", {pass: retry.pass.toLocaleString()}));
    }
    const leadingProgress = showGraph ? hydrationLabel && hydrationProgress : sourceProgress;
    if (leadingProgress && leadingProgress.total && leadingProgress.total > 0) {
      progressPercent = Math.min(100, Math.floor(leadingProgress.processed * 100 / leadingProgress.total));
    } else if (buildProgress?.stage === "notes" && !buildLabel && buildTotal > 0 && !this.index.isOnDemandMode()) {
      progressPercent = Math.min(100, Math.floor(buildDone * 100 / buildTotal));
    }
    if (this.index.isWaitingForNativeResolution?.()) labels.push(this.translator("index.waitingNativeResolution"));
    if (urlLabel && phase !== "deferred") labels.push(urlLabel);
    const persistence = this.index.getSnapshotPersistenceDiagnostics?.();
    const cacheSavePending = phase !== "deferred" && Boolean(persistence?.pending);
    const saveFailed = !cacheSavePending && !persistence?.active
      && (persistence?.writer?.outcome === "failed" || persistence?.writer?.outcome === "unavailable");
    if (persistence?.waitingForFocus) labels.push(this.translator("index.cacheWaitingForFocus"));
    else if (persistence?.active) labels.push(this.translator("index.statusSavingCache"));
    else if (cacheSavePending) labels.push(this.translator("index.statusCacheSavePending"));
    else if (saveFailed) labels.push(this.translator("index.cacheSaveFailed"));
    const activeWork = phase !== "deferred" && Boolean(phase === "loading-cache" || phase === "indexing" || phase === "saving-cache"
      || patching || this.index.hasActiveSemanticPreparation?.() || sourceActive || aliasProgress
      || urlProgress.active || persistence?.active);
    // Read authority is independent of background completion. Describe the remaining work here;
    // an unqualified ready line beside loading/saving makes the indicator contradict itself.
    if (phase === "ready" && showGraph && (activeWork || urlLabel || saveFailed)) {
      labels.shift();
      if (!labels.length) labels.push(this.translator("index.statusUpdating"));
    }
    const effortPercent = this.initialIndexComplete && this.lastIndexForeground === false && !persistence?.active
      ? this.settings.backgroundIndexingEffort : 100;
    if (activeWork && effortPercent < 100) {
      labels.push(this.translator(effortPercent === 0 ? "indexing.backgroundPausedStatus" : "indexing.backgroundReducedStatus"));
    }
    const hasIssue = saveFailed || urlProgress.failed && !urlProgress.active;
    return { ...facts, activeWork, cacheSavePending, effortPercent, label: [...new Set(labels)].join("\n"), totalFiles,
      ...(hasIssue ? {hasIssue: true} : {}),
      ...(progressPercent !== undefined ? {progressPercent} : {}) };
  }

  /**
   * Read retained startup timings, current work and aggregate counters without vault enumeration or
   * scheduling. A CLI client can reconnect after a timeout; startup continues independently and the
   * completed trace remains available for this plugin lifetime. No owner identities are exported.
   */
  getStartupDiagnostics() {
    const status = this.index ? this.computeIndexStatusFacts(this.cachedMarkdownFileCount, false) : null;
    return {
      ...this.startupDiagnostics.snapshot(),
      admission: {...this.startupIndexPolicy, admitted: this.indexPreparationAdmitted},
      progress: { source: this.startupDiagnostics.progress("source"), hydration: this.startupDiagnostics.progress("hydration") },
      status,
      hydration: this.index?.getSnapshotHydrationDiagnostics() ?? null,
      source: this.index?.getSourceAcquisitionCounters() ?? null,
      semantic: this.index?.getSemanticPreparationDiagnostics() ?? null,
    };
  }

  /** Throttle per-note activity, but always publish settled progress without a trailing timer. */
  notifyStartupProgress(settled = false): void {
    const now = window.performance.now();
    if (!settled && now - this.lastStartupProgressNotification < 250) return;
    this.lastStartupProgressNotification = now;
    this.notifyIndexStatus(settled);
  }

  subscribeIndexStatus(listener: () => void): () => void {
    this.indexStatusListeners.add(listener);
    return () => this.indexStatusListeners.delete(listener);
  }

  /** Reuse the existing status read and retain only phase transitions, never per-file progress chatter. */
  private notifyIndexStatus(settled = false): void {
    const status = this.getIndexStatus();
    if (status.phase !== this.lastSupportIndexPhase) {
      this.lastSupportIndexPhase = status.phase;
      this.supportEvents.record("index-phase-change", { category: "index", phase: status.phase });
    }
    const key = `${status.upToDate ? "1" : "0"}:${status.activeWork ? "1" : "0"}:${status.hasIssue ? "1" : "0"}:${status.cacheSavePending ? "1" : "0"}:${status.effortPercent}:${status.phase}:${status.indexedFiles}:${status.totalFiles}:${status.progressPercent ?? ""}:${status.label}`;
    // A view can observe transient work via graph or presentation events between throttled
    // coordinator ticks. Reconcile its final state even when both ticks saw the same result.
    const terminal = settled && !status.activeWork && (status.upToDate || status.phase === "incomplete");
    if (key === this.lastIndexStatusKey && !terminal) return;
    this.lastIndexStatusKey = key;
    for (const listener of this.indexStatusListeners) listener();
  }

  subscribeGraphLenses(listener: (lenses: KplexSettings["graphLenses"]) => void): () => void {
    this.graphLensListeners.add(listener);
    return () => this.graphLensListeners.delete(listener);
  }

  /** Apply explicit menu intent to the current durable list without replacing concurrent lens edits. */
  setGraphLensVisibility(id: string | null, enabled: boolean): Promise<StyleCommitResult> {
    return this.updateStyleSettings(draft => {
      if (this.settings.graphLensesColorFuture !== undefined) throw new Error("Newer lens colors are read-only");
      draft.graphLenses = draft.graphLenses.map(lens => (id === null || lens.id === id) && lens.enabled !== enabled ? {...lens, enabled} : lens);
    }, this.captureAppearanceOwner());
  }

  /** Lens edits share the durable appearance queue and merge against their captured editor baseline. */
  async setGraphLenses(lenses: KplexSettings["graphLenses"], baseline = this.settings.graphLenses, owner = this.captureAppearanceOwner()): Promise<StyleCommitResult> {
    const opening = structuredClone(baseline), edited = structuredClone(lenses);
    const result = await this.updateStyleSettings(draft => {
      if (this.settings.graphLensesColorFuture !== undefined) throw new Error("Newer lens colors are read-only");
      const merged = mergeGraphLensDefinitions(opening, edited, draft.graphLenses);
      const known = new Set(appearanceColorReferences({graphLenses: draft.graphLenses}).map(value => JSON.stringify(value)));
      for (const value of appearanceColorReferences({graphLenses: merged})) if (!known.has(JSON.stringify(value))) requireNamedColor(value, draft.colorPreferences);
      draft.graphLenses = merged;
    }, owner);
    return result;
  }

  /** Read only selected settings data for a native sharing preview, never graph/vault/device state. */
  readPortableSharingState(source = this.settings): SharingState {
    const definition = (this.viewSettingsRegistry ?? builtInCanvasViewSettings).definition("wuxing");
    const library = definition && facetLibrary(readViewConfiguration(definition, source.canvasViewSettings));
    return {presets: library?.presets ?? {}, lenses: source.graphLenses, palette: source.colorPreferences.palette};
  }

  /** Preview and Save reuse actual installed-library capacity/palette admission, never an approximate parallel schema. */
  previewPortableSharing(plan: PreparedImport, source = this.settings): ReturnType<typeof applyPortableImport> {
    if (source.graphLensesColorFuture !== undefined || source.colorPreferencesFuture !== undefined || source.appearanceThemesFuture !== undefined) throw new Error("Newer sharing dependencies are read-only");
    const applied = applyPortableImport(plan, this.readPortableSharingState(source));
    const preferences = {...source.colorPreferences, palette: applied.palette};
    if (migrateColorPreferences(preferences).future !== undefined) throw new PortableSharingCapacityError();
    const known = new Set(appearanceColorReferences({graphLenses: source.graphLenses}).map(value => JSON.stringify(value)));
    for (const value of appearanceColorReferences({graphLenses: applied.lenses})) if (!known.has(JSON.stringify(value))) requireNamedColor(value, preferences);
    if (applied.preset) {
      const registry = this.viewSettingsRegistry ?? builtInCanvasViewSettings, definition = registry.definition("wuxing");
      if (!definition) throw new Error("Facets configuration is unavailable");
      let next: Record<string, unknown>;
      try {next = editViewConfigurationAt(definition, source.canvasViewSettings, {field: "presets", path: [plan.choices.targetId]}, {kind: "set", value: applied.preset});}
      catch {throw new PortableSharingCapacityError();}
      registry.validatePaletteReferences(definition, source.canvasViewSettings, next, applied.palette);
    }
    return applied;
  }

  /** Import one reviewed plan through the existing atomic appearance/view writer. No view selection or lens activation is granted. */
  async importPortableSharing(plan: PreparedImport, current: () => boolean, owner = this.captureAppearanceOwner()): Promise<StyleCommitResult> {
    const submitted = JSON.parse(JSON.stringify(plan)) as PreparedImport;
    const definition = (this.viewSettingsRegistry ?? builtInCanvasViewSettings).definition("wuxing");
    if (submitted.package.kind === "facets" && !definition) throw new Error("Facets configuration is unavailable");
    const address = {field: "presets", path: [submitted.choices.targetId]}, expected = definition
      ? readViewConfigurationAt(definition, this.settings.canvasViewSettings, address) : {present: false};
    const incoming = this.receivedSettingsOwner(submitted.package.kind === "facets" && definition
      ? viewConfigurationUpdateDomain(definition, address) : "graphLenses");
    return this.updateStyleSettings(draft => {
      if (!current() || !incoming() || this.unloading) throw new Error(this.translator("settingsSync.conflict"));
      if (this.settings.graphLensesColorFuture !== undefined || this.settings.colorPreferencesFuture !== undefined) throw new Error("Newer sharing dependencies are read-only");
      const applied = this.previewPortableSharing(submitted, this.settingsForWrite());
      draft.graphLenses = applied.lenses;draft.colorPreferences = {...draft.colorPreferences, palette: applied.palette};
    }, owner, submitted.package.kind === "facets" ? {canvasViewEdit: {id: "wuxing", address, value: submitted.package.preset, expected,
      current: () => current() && incoming()}} : {});
  }

  subscribeNodeFlair(listener: (path: string) => void): () => void {
    this.nodeFlairListeners.add(listener);
    return () => this.nodeFlairListeners.delete(listener);
  }

  requestNodeFlair(path: string): void {
    for (const listener of this.nodeFlairListeners) listener(path);
  }

  /** Lease feedback to one mounted Plex; cleanup cannot unregister its replacement. */
  registerLinkedNodeFeedback(host: WorkspaceLeaf, feedback: (origin: GraphPage, target: GraphPage) => void): () => void {
    this.linkedNodeFeedback.set(host, feedback);
    return () => {if (this.linkedNodeFeedback.get(host) === feedback) this.linkedNodeFeedback.delete(host);};
  }

  /** Capture only the invoking view incarnation. Late saves keep their disk result but cannot
   * notify a closed, navigated or migrated Plex, or another open view with different filters. */
  captureLinkedNodeFeedback(host?: WorkspaceLeaf): (origin: GraphPage, target: GraphPage) => void {
    const feedback = host && this.linkedNodeFeedback.get(host), container = host?.view.containerEl, doc = container?.ownerDocument;
    return (origin, target) => {
      if (this.unloading || !host || !feedback || this.linkedNodeFeedback.get(host) !== feedback
        || host.view.containerEl !== container || !container?.isConnected || container.ownerDocument !== doc) return;
      try {feedback(origin, target);} catch (error) {
        // Optional presentation feedback cannot turn a committed relationship into a failed save.
        console.error("K-Plex linked-node feedback failed", error);
      }
    };
  }

  subscribeSidecar(listener: () => void): () => void {
    this.sidecarListeners.add(listener);
    return () => this.sidecarListeners.delete(listener);
  }

  private notifySidecar(): void {
    for (const listener of this.sidecarListeners) listener();
  }

  private isManagedSidecarLeaf(leaf: WorkspaceLeaf | null | undefined): boolean {
    if (!leaf) return false;
    for (const managed of this.sidecarLeaves.values()) if (managed === leaf) return true;
    return false;
  }

  private validateSidecarLeaf(hostLeaf: WorkspaceLeaf): WorkspaceLeaf | null {
    const leaf = this.sidecarLeaves.get(hostLeaf) ?? null;
    if (!leaf) return null;
    if (!this.leafIsAttached(leaf)) {
      this.deleteSidecarOwner(hostLeaf);
      const session = this.documentSession(hostLeaf);
      if (session?.linkedDocumentLeaf === leaf) {
        session.linkedDocumentLeaf = null;session.preferences.documentSyncMode = "off";session.preferences.sidecarOpen = false;session.persist();
      }
      return null;
    }
    return leaf;
  }

  private availableSidecarLeaf(hostLeaf: WorkspaceLeaf): WorkspaceLeaf | null {
    if (hostLeaf.view.getViewType() === KPLEX_SIDEPANEL_VIEW_TYPE) return null;
    const collapsed = this.collapsedPlexHosts.get(hostLeaf);
    if (collapsed && this.leafIsAttached(collapsed.sidecarLeaf)) return collapsed.sidecarLeaf;

    const managed = this.validateSidecarLeaf(hostLeaf);
    return managed && this.adjacentPosition(hostLeaf, managed) ? managed : null;
  }

  /** Report an existing editor associated with this surface without creating or adopting a leaf. */
  hasAssociatedEditor(hostLeaf: WorkspaceLeaf): boolean {
    return this.availableSidecarLeaf(hostLeaf) !== null;
  }

  /** Focus only this surface's managed companion; an unrelated document tab is never a fallback. */
  focusAssociatedEditor(hostLeaf: WorkspaceLeaf): boolean {
    const leaf = this.availableSidecarLeaf(hostLeaf);
    if (!leaf) return false;
    this.app.workspace.setActiveLeaf(leaf, { focus: true });
    if (leaf.view instanceof MarkdownView) leaf.view.editor.focus();
    else leaf.view.containerEl.focus();
    return true;
  }

  getSidecarPosition(hostLeaf: WorkspaceLeaf): SidecarPosition | null {
    if (hostLeaf.view.getViewType() === KPLEX_SIDEPANEL_VIEW_TYPE) return null;
    const collapsed = this.collapsedPlexHosts.get(hostLeaf);
    if (collapsed && this.leafIsAttached(collapsed.sidecarLeaf)) return collapsed.position;
    const managed = this.validateSidecarLeaf(hostLeaf);
    return managed ? this.adjacentPosition(hostLeaf, managed) : null;
  }

  isSidecarOpen(hostLeaf: WorkspaceLeaf): boolean {
    return this.getSidecarPosition(hostLeaf) !== null;
  }

  /**
   * Offer the visible tab in one unambiguous group on the configured edge, without acquiring it.
   * Hidden tabs, embedded views, other Plex surfaces and already managed companions are ineligible.
   * A hidden managed companion does not prevent attaching its group's displayed sibling tab.
   * Multiple groups sharing that edge remain ambiguous, including utility-only groups.
   */
  getAdjacentSidecarCandidate(hostLeaf: WorkspaceLeaf): WorkspaceLeaf | null {
    const session = this.documentSession(hostLeaf); if (!session) return null;
    if (this.unloading || this.startupInitializing || !this.leafIsAttached(hostLeaf)
      || hostLeaf.view.getViewType() === KPLEX_SIDEPANEL_VIEW_TYPE
      || this.sidecarMovingHosts.has(hostLeaf)) return null;
    const groups = new Map<HTMLElement, WorkspaceLeaf[]>();
    this.app.workspace.iterateAllLeaves(/** Inspect native geometry only; no file reads or ownership changes. */ leaf => {
      if (leaf === hostLeaf || this.adjacentPosition(hostLeaf, leaf) !== session.preferences.sidecarPosition) return;
      const group = this.leafGroupElement(leaf);
      if (!group) return;
      const members = groups.get(group) ?? [];
      members.push(leaf);
      groups.set(group, members);
    });
    if (groups.size !== 1) return null;
    const visible = [...groups.values()][0].filter(/** Select the displayed native tab, never a hidden sibling. */ leaf => this.leafIsVisible(leaf));
    if (visible.length !== 1) return null;
    const leaf = visible[0];
    const type = leaf.getViewState().type;
    if (type === KPLEX_VIEW_TYPE || type === KPLEX_SIDEPANEL_VIEW_TYPE
      || isEmbeddedMarkdownLeaf(leaf) || this.isManagedSidecarLeaf(leaf)) return null;
    return type === "empty" || this.fileForLeaf(leaf) || this.indexedUrlPathForLeaf(leaf) ? leaf : null;
  }

  /** Read the exact displayed note/URL identity; an empty pane cannot supply a graph center. */
  getAdjacentSidecarTarget(hostLeaf: WorkspaceLeaf): { file: TFile | null; path: string } | null {
    const leaf = this.getAdjacentSidecarCandidate(hostLeaf);
    if (!leaf) return null;
    const file = this.fileForLeaf(leaf);
    const path = file?.path ?? this.indexedUrlPathForLeaf(leaf);
    return path ? { file, path } : null;
  }

  /**
   * Explicitly claim the currently eligible adjacent tab, then apply the selected initial flow.
   * No split is created/resized. Reverse flow preserves native content/mode and returns its identity
   * to this App's existing partial-index follow owner. Failure releases ownership without closing
   * the user's pane; overlapping attachment/move requests cannot acquire it twice.
   */
  async attachAdjacentSidecar(hostLeaf: WorkspaceLeaf, direction: "to-leaf" | "to-plex", page?: GraphPage): Promise<{ file: TFile | null; path: string } | null> {
    const session = this.documentSession(hostLeaf); if (!session) return null;
    const leaf = this.getAdjacentSidecarCandidate(hostLeaf);
    if (!leaf) return null;
    const file = this.fileForLeaf(leaf);
    const path = file?.path ?? this.indexedUrlPathForLeaf(leaf);
    if (direction === "to-plex" && !path) return null;
    if (direction === "to-leaf" && (!page || !page.file && !page.url
      || page.file && this.app.vault.getFileByPath(page.file.path) !== page.file
      || page.url && !youtubeEmbed(page.url) && !isWebViewerAvailable(this.app, page.url))) return null;
    const previous = {
      sidecar: this.sidecarLeaves.get(hostLeaf), targetId: session.targetId,
      linked: session.linkedDocumentLeaf, last: session.lastDocumentLeaf,
      mode: session.preferences.documentSyncMode, open: session.preferences.sidecarOpen,
      file: session.preferences.sidecarLastFilePath, url: session.preferences.sidecarLastUrl,
    };
    this.sidecarMovingHosts.add(hostLeaf);
    this.setSidecarOwner(hostLeaf, leaf);
    session.linkedDocumentLeaf = leaf;
    session.lastDocumentLeaf = leaf;
    session.preferences.documentSyncMode = "pinned";
    session.preferences.sidecarOpen = true;
    this.notifySidecar();
    try {
      if (direction === "to-leaf" && page) await this.openPageInSidecarLeaf(leaf, page, undefined, hostLeaf);
      else {
        session.preferences.sidecarLastFilePath = file?.path ?? "";
        session.preferences.sidecarLastUrl = this.webViewerUrlForLeaf(leaf) ?? "";
      }
      session.persist();
      // A moved/closed leaf or an explicit detach during persistence wins over completion.
      if (this.unloading || this.sidecarLeaves.get(hostLeaf) !== leaf) return null;
      if (!this.leafIsAttached(leaf) || this.adjacentPosition(hostLeaf, leaf) !== session.preferences.sidecarPosition) {
        await this.releaseSidecar(hostLeaf, true);
        return null;
      }
      const currentFile = this.fileForLeaf(leaf);
      const currentPath = currentFile?.path ?? this.indexedUrlPathForLeaf(leaf);
      return direction === "to-plex" && currentPath ? { file: currentFile, path: currentPath } : null;
    } catch (error) {
      if (this.sidecarLeaves.get(hostLeaf) === leaf) {
        this.deleteSidecarOwner(hostLeaf);
        // Reattaching a visible sibling must not lose the original companion if native opening fails.
        if (previous.sidecar && this.leafIsAttached(previous.sidecar) && !this.isManagedSidecarLeaf(previous.sidecar)) {
          this.setSidecarOwner(hostLeaf, previous.sidecar);
        }
        session.targetId = previous.targetId;
        session.linkedDocumentLeaf = previous.linked;
        session.lastDocumentLeaf = previous.last;
        session.preferences.documentSyncMode = previous.mode;
        session.preferences.sidecarOpen = previous.open;
        session.preferences.sidecarLastFilePath = previous.file;
        session.preferences.sidecarLastUrl = previous.url;
      }
      throw error;
    } finally {
      this.sidecarMovingHosts.delete(hostLeaf);
      this.notifySidecar();
    }
  }

  private createSidecarLeaf(hostLeaf: WorkspaceLeaf, position: SidecarPosition): WorkspaceLeaf {
    const direction = position === "left" || position === "right" ? "vertical" : "horizontal";
    const before = position === "left" || position === "above";
    return this.app.workspace.createLeafBySplit(hostLeaf, direction, before);
  }

  private leafMatchesPersistedSidecarTarget(leaf: WorkspaceLeaf, hostLeaf: WorkspaceLeaf): boolean {
    const session = this.documentSession(hostLeaf); if (!session) return false;
    const state = leaf.getViewState();
    if (session.preferences.sidecarLastFilePath) {
      const fileState = state.state as { file?: unknown } | undefined;
      return this.fileForLeaf(leaf)?.path === session.preferences.sidecarLastFilePath
        || fileState?.file === session.preferences.sidecarLastFilePath;
    }
    if (session.preferences.sidecarLastUrl) {
      return this.webViewerUrlForLeaf(leaf) === session.preferences.sidecarLastUrl;
    }
    return false;
  }

  private navigationHistoryScoreForLeaf(leaf: WorkspaceLeaf): number {
    const file = this.fileForLeaf(leaf);
    if (!file) return -1;
    return this.settings.navigationHistory.findLastIndex(entry => savedNodePath(entry) === file.path);
  }

  private leafTabIsActive(leaf: WorkspaceLeaf): boolean {
    const bridged = leaf as WorkspaceLeaf & { tabHeaderEl?: HTMLElement };
    if (bridged.tabHeaderEl?.isConnected) return bridged.tabHeaderEl.classList.contains("is-active");
    return (leaf.getViewState() as { active?: boolean }).active === true;
  }

  private restoredSidecarCandidate(hostLeaf: WorkspaceLeaf): WorkspaceLeaf | null {
    const session = this.documentSession(hostLeaf); if (!session) return null;
    if (session.restored) {
      const leaf = session.targetId ? this.app.workspace.getLeafById(session.targetId) : null;
      return leaf && leaf !== hostLeaf && this.leafIsAttached(leaf) && !this.isManagedSidecarLeaf(leaf)
        && this.isDocumentLeafCandidate(leaf) && this.adjacentPosition(hostLeaf, leaf) === session.preferences.sidecarPosition ? leaf : null;
    }
    // Startup restore is spatial first. Persisted sidecarPosition records which *tab group* K-Plex
    // owned before shutdown, while Obsidian itself restores that group. Do not jump to a matching
    // document on another side: in a layout with panes left/right/below that would reconnect K-Plex
    // to the wrong user tab simply because it happens to show the same note.
    const rememberedGroups = new Map<HTMLElement, WorkspaceLeaf[]>();
    const ungroupedRemembered: WorkspaceLeaf[] = [];

    this.app.workspace.iterateAllLeaves((leaf) => {
      if (leaf === hostLeaf || this.isManagedSidecarLeaf(leaf) || !this.isDocumentLeafCandidate(leaf)) return;
      if (this.adjacentPosition(hostLeaf, leaf) !== session.preferences.sidecarPosition) return;
      const group = this.leafGroupElement(leaf);
      if (!group) {
        ungroupedRemembered.push(leaf);
        return;
      }
      const members = rememberedGroups.get(group) ?? [];
      members.push(leaf);
      rememberedGroups.set(group, members);
    });

    // There must be exactly one adjacent document tab-group on the remembered side. If the host
    // edge is split into two independent groups, ownership is genuinely ambiguous and K-Plex must
    // not adopt either one automatically (issue #17).
    if (rememberedGroups.size === 1) {
      const candidates = [...rememberedGroups.values()][0] ?? [];

      // Strongest identity: remember the actual document/URL the managed sidecar displayed. The
      // graph center can legitimately be different from the sidecar content, so lastActivePath is
      // not a valid substitute for sidecar identity.
      const exact = candidates.filter((leaf) => this.leafMatchesPersistedSidecarTarget(leaf, hostLeaf));
      if (exact.length === 1) return exact[0];

      // Obsidian normally restores one selected tab per group. Prefer its active/visible tab before
      // consulting global "most recent" state, which is unreliable during startup hydration.
      const activeState = candidates.filter((leaf) => this.leafTabIsActive(leaf));
      if (activeState.length === 1) return activeState[0];
      const visible = candidates.filter((leaf) => this.leafIsVisible(leaf));
      if (visible.length === 1) return visible[0];

      // Backward-compatible heuristic for settings written before sidecarLastFilePath existed:
      // if exactly one candidate is present in K-Plex navigation history, or one is clearly the
      // most recent K-Plex page among the candidates, prefer it. This is intentionally scoped to
      // the remembered-side group and can never select a left/bottom pane when the sidecar was right.
      const scored = candidates
        .map((leaf) => ({ leaf, score: this.navigationHistoryScoreForLeaf(leaf) }))
        .filter((item) => item.score >= 0)
        .sort((a, b) => b.score - a.score);
      if (scored.length === 1 || (scored.length > 1 && scored[0].score > scored[1].score)) return scored[0].leaf;

      if (candidates.length === 1) return candidates[0];
      return null;
    }

    // Very early in workspace hydration parent tab-group DOM may not yet be available. A single
    // geometrically adjacent document leaf is still safe; multiple leaves remain ambiguous.
    if (rememberedGroups.size === 0 && ungroupedRemembered.length === 1) return ungroupedRemembered[0];
    return null;
  }

  private async waitForRestoredSidecarCandidate(hostLeaf: WorkspaceLeaf): Promise<WorkspaceLeaf | null> {
    // onLayoutReady can precede DeferredView/tab-group geometry settling. Poll briefly rather than
    // creating a new split. The operation is asynchronous and never blocks Obsidian's UI thread.
    const hostGroup = this.leafGroupElement(hostLeaf);
    const viewWindow = hostGroup?.ownerDocument.defaultView ?? window;
    for (let attempt = 0; attempt < 24; attempt += 1) {
      const candidate = this.restoredSidecarCandidate(hostLeaf);
      if (candidate) return candidate;
      await new Promise<void>((resolve) => viewWindow.setTimeout(resolve, attempt < 4 ? 0 : 75));
    }
    return null;
  }

  /** Adopt an unchanged startup match only while its exact opening view and unclaimed ownership survive. */
  private async restorePersistedSidecar(hostLeaf: WorkspaceLeaf): Promise<void> {
    const session = this.documentSession(hostLeaf); if (!session) return ;
    this.seedLegacyDocumentSession(hostLeaf, session);
    if (session.restored && !session.preferences.sidecarOpen && session.preferences.documentSyncMode !== "off" && session.targetId) {
      const leaf = this.app.workspace.getLeafById(session.targetId);
      if (leaf && !this.isManagedSidecarLeaf(leaf) && this.isDocumentLeafCandidate(leaf)) {
        if (session.preferences.documentSyncMode === "pinned") session.linkedDocumentLeaf = leaf;
        else session.lastDocumentLeaf = leaf;
      }
      return;
    }
    if (!session.preferences.sidecarOpen || hostLeaf.view.getViewType() === KPLEX_SIDEPANEL_VIEW_TYPE) return;
    if (!this.leafIsAttached(hostLeaf) || this.isSidecarOpen(hostLeaf)) return;
    if (session.restoreTask) {
      await session.restoreTask;
      return;
    }
    if (session.restoreAttempted) return;

    const task = (async () => {
      if (!session.preferences.sidecarOpen || !this.leafIsAttached(hostLeaf) || this.isSidecarOpen(hostLeaf)) return;
      session.restoreAttempted = true;
      const hostView = hostLeaf.view, revision = this.plexFoldRevisions.get(hostLeaf);
      /** Awaited startup discovery cannot supersede explicit acquisition, release or native remount. */
      const current = (): boolean => !this.unloading && session.preferences.sidecarOpen && this.leafIsAttached(hostLeaf)
        && hostLeaf.view === hostView && !session.disposed
        && this.plexFoldRevisions.get(hostLeaf) === revision && !this.sidecarLeaves.has(hostLeaf) && !this.sidecarMovingHosts.has(hostLeaf);

      // Give Obsidian's restored split tree and DeferredViews time to hydrate before matching the
      // remembered adjacent tab-group. Startup restoration must never create an extra pane merely
      // because a legitimate restored sidecar has not produced a usable DOMRect yet.
      await this.waitForWorkspaceLayout(hostLeaf, 3);
      if (!current()) return;
      const restored = await this.waitForRestoredSidecarCandidate(hostLeaf);
      if (!current()) return;
      if (!restored) {
        // Preserve the user's restored workspace exactly as Obsidian opened it. A later explicit
        // sidecar action may create a managed companion, but startup itself is non-greedy.
        this.notifySidecar();
        return;
      }
      if (!this.leafIsAttached(restored) || this.isManagedSidecarLeaf(restored)) return;
      const actualPosition = this.adjacentPosition(hostLeaf, restored);
      if (!actualPosition) return;

      this.setSidecarOwner(hostLeaf, restored);
      session.linkedDocumentLeaf = restored;
      session.lastDocumentLeaf = restored;
      session.preferences.documentSyncMode = "pinned";
      session.preferences.sidecarPosition = actualPosition;
      const restoredFile = this.fileForLeaf(restored);
      if (restoredFile) {
        session.preferences.sidecarLastFilePath = restoredFile.path;
        session.preferences.sidecarLastUrl = "";
      } else {
        const restoredUrl = this.webViewerUrlForLeaf(restored);
        if (restoredUrl) {
          session.preferences.sidecarLastUrl = restoredUrl;
          session.preferences.sidecarLastFilePath = "";
        }
      }
      session.persist();
      this.notifySidecar();
    })();
    session.restoreTask = task;
    try {
      await task;
    } finally {
      if (session.restoreTask === task) session.restoreTask = null;
    }
  }

  private ensureSidecarLeaf(hostLeaf: WorkspaceLeaf): WorkspaceLeaf | null {
    const session = this.documentSession(hostLeaf); if (!session) return null;
    if (hostLeaf.view.getViewType() === KPLEX_SIDEPANEL_VIEW_TYPE) return null;
    let leaf = this.validateSidecarLeaf(hostLeaf);

    // A managed sidecar that the user manually moved away becomes an ordinary document tab. Keep
    // it open, release ownership, and create a fresh companion split rather than dragging that tab
    // back or later detaching it as collateral damage.
    if (leaf && !this.adjacentPosition(hostLeaf, leaf)) {
      this.deleteSidecarOwner(hostLeaf);
      if (session.linkedDocumentLeaf === leaf) session.linkedDocumentLeaf = null;
      session.lastDocumentLeaf = leaf;
      leaf = null;
    }

    // Normal Open never adopts an arbitrary adjacent/pinned tab. Existing tabs require the
    // separate explicit attachment gesture before Sidecar close/move can manage them.
    if (!leaf) leaf = this.createSidecarLeaf(hostLeaf, session.preferences.sidecarPosition);
    this.setSidecarOwner(hostLeaf, leaf);
    session.preferences.sidecarOpen = true;
    session.preferences.documentSyncMode = "pinned";
    session.linkedDocumentLeaf = leaf;
    session.lastDocumentLeaf = leaf;
    const actualPosition = this.adjacentPosition(hostLeaf, leaf);
    if (actualPosition) session.preferences.sidecarPosition = actualPosition;
    return leaf;
  }

  /**
   * Deliberately inspect a file and line in the managed companion. An older passive open must
   * not reapply its preview preference after this explicit source request finishes.
   */
  async openMarkdownInSidecar(hostLeaf: WorkspaceLeaf, file: TFile, line = 0, sourceMode = true): Promise<void> {
    if (!canIndexPath(this.app, file.path)) return;
    const session = this.documentSession(hostLeaf); if (!session) return ;
    const leaf = this.ensureSidecarLeaf(hostLeaf);
    if (!leaf) {
      await this.openInDocumentLeaf(file, hostLeaf);
      return;
    }
    session.suppression = { path: file.path, until: Date.now() + 1800 };
    await this.syncSidecarToPage(hostLeaf, {file, url: null}, leaf, {active: false, sourceMode, line});
    this.notifySidecar();
  }

  /**
   * Retire completion leases only for owners of this exact managed destination. Explicit native
   * navigation wins over an older passive request even when both display the same canonical file.
   * This bounded inventory neither intercepts host events nor cancels native openFile itself.
   */
  private retirePassiveSidecarRequestsForLeaf(leaf: WorkspaceLeaf): void {
    for (const [hostLeaf, sidecarLeaf] of this.sidecarLeaves) {
      if (sidecarLeaf === leaf) this.passiveSidecarSyncRequests.delete(hostLeaf);
    }
  }

  /**
   * Open the selected page in the supplied native Sidecar leaf, preserving host navigation and
   * localized failure feedback. Passive callers supply an exact destination/request lifetime;
   * retired awaited opens cannot apply Markdown mode to a newer file or representation.
   * Passive file changes skip an already-correct Markdown mode instead of scheduling another
   * native state update; explicit representation requests still reapply their selected mode.
   * Explicit Open/move callers retain their existing unconditional representation behavior.
   */
  private async openPageInSidecarLeaf(leaf: WorkspaceLeaf, page: DocumentTarget, stillCurrent?: () => boolean, hostLeaf?: WorkspaceLeaf, intent?: DocumentOpenIntent): Promise<void> {
    const session = this.documentSession(hostLeaf); if (!session) return;
    if (!stillCurrent && hostLeaf) {await this.syncSidecarToPage(hostLeaf, page, leaf, {active: false});return;}
    if (stillCurrent && !stillCurrent()) return;
    if (!stillCurrent) this.retirePassiveSidecarRequestsForLeaf(leaf);
    if (page.url) {
      const managed = Boolean(hostLeaf && this.sidecarLeaves.get(hostLeaf) === leaf);
      const youtubePlayer = managed && Boolean(youtubeEmbed(page.url));
      // setViewState resolves to a missing-plugin placeholder rather than rejecting an unavailable view.
      // Keep the companion's actual content/restore identity; explicit Open still uses host URL routing.
      if (!youtubePlayer && !isWebViewerAvailable(this.app, page.url)) {
        if (!managed || intent) new Notice(this.translator("notice.webViewerUnavailable"), 2600);
        return;
      }
      try {
        await leaf.setViewState(youtubePlayer
          ? {type: KPLEX_YOUTUBE_VIEW_TYPE, state: {url: page.url}, active: false}
          : {type: "webviewer", state: {url: page.url, navigate: true}, active: false});
        if ((!stillCurrent || stillCurrent()) && this.leafDisplaysPage(leaf, page, youtubePlayer)) {
          session.preferences.sidecarLastUrl = page.url;session.preferences.sidecarLastFilePath = "";
        }
      } catch {
        if (!stillCurrent || stillCurrent()) new Notice(this.translator("notice.webViewerUnavailable"), 2600);
      }
      return;
    }
    if (!page.file) {
      await leaf.setViewState({ type: "empty", active: false });
      if (!stillCurrent || stillCurrent()) {session.preferences.sidecarLastFilePath = "";session.preferences.sidecarLastUrl = "";}
      return;
    }
    if (intent?.markdown) await leaf.setViewState({type: "markdown", state: {file: page.file.path, mode: "source"}, active: intent.active},
      {line: Math.max(0, Math.floor(intent.line ?? 0))});
    else if (intent || !this.leafDisplaysPage(leaf, page)) await leaf.openFile(page.file, {active: intent?.active ?? false,
      ...(intent?.subpath ? {eState: {subpath: intent.subpath}} : {})});
    if (stillCurrent && (!stillCurrent() || !this.leafDisplaysPage(leaf, page))) return;
    session.preferences.sidecarLastFilePath = page.file.path;session.preferences.sidecarLastUrl = "";
    const state = leaf.getViewState();
    const mode = intent?.sourceMode === true ? "source" : session.preferences.sidecarMarkdownMode === "preview" ? "preview" : "source";
    if (state.type === "markdown" && (intent || state.state?.mode !== mode)) {
      await leaf.setViewState({
        ...state,
        active: false,
        state: { ...state.state, mode },
      }, intent?.line === undefined ? undefined : {line: Math.max(0, Math.floor(intent.line))});
    }
  }

  /** Open the managed companion through existing document/layout fences. Optional modifier intent
   * folds only this completed native pair, after its moving lease ends; superseded opens cannot fold a successor. */
  async openSidecar(hostLeaf: WorkspaceLeaf, page: GraphPage, maximize = false): Promise<void> {
    if (page.url && isObsidianUri(page.url)) return;
    const session = this.documentSession(hostLeaf);if (!session) return;
    const hostView = hostLeaf.view;
    const hostGeneration = maximize && hostView instanceof KplexView ? hostView.getPlexFoldGeneration() : null;
    let openedLeaf: WorkspaceLeaf | null = null;
    let openedRevision: number | undefined;
    // Opening can emit layout-change before the new split has usable geometry,
    // just like moving an existing companion. Retain ownership through that boundary.
    const alreadyMoving = this.sidecarMovingHosts.has(hostLeaf);
    this.sidecarMovingHosts.add(hostLeaf);
    try {
      const leaf = this.ensureSidecarLeaf(hostLeaf);
      if (!leaf) return;
      const revision = session.revision;
      await this.openPageInSidecarLeaf(leaf, page, undefined, hostLeaf);
      if (this.documentSession(hostLeaf) !== session || session.revision !== revision || this.sidecarLeaves.get(hostLeaf) !== leaf) return;
      await this.waitForWorkspaceLayout(hostLeaf);
      if (this.documentSession(hostLeaf) !== session || session.revision !== revision || this.sidecarLeaves.get(hostLeaf) !== leaf) return;
      // Retained pixel bases from an earlier move can leave the new companion
      // with no allocation. Reuse the native adjacent-pane sizing repair.
      this.ensureAdjacentFileLeafSize(hostLeaf, leaf);
      await this.waitForWorkspaceLayout(hostLeaf);
      if (this.documentSession(hostLeaf) !== session || session.revision !== revision || this.sidecarLeaves.get(hostLeaf) !== leaf) return;
      session.persist();
      this.notifySidecar();
      openedLeaf = leaf; openedRevision = revision;
    } finally {
      if (!alreadyMoving && this.documentSession(hostLeaf) === session) this.sidecarMovingHosts.delete(hostLeaf);
    }
    if (maximize && !alreadyMoving && openedLeaf && this.documentSession(hostLeaf) === session
      && session.revision === openedRevision && this.sidecarLeaves.get(hostLeaf) === openedLeaf
      && hostLeaf.view === hostView && hostView instanceof KplexView && hostView.getPlexFoldGeneration() === hostGeneration) {
      await this.collapsePlexForSidecar(hostLeaf);
    }
  }

  async closeSidecar(hostLeaf: WorkspaceLeaf, persist = true): Promise<void> {
    const session = this.documentSession(hostLeaf); if (!session) return ;
    const collapsed = this.collapsedPlexHosts.get(hostLeaf);
    const leaf = this.sidecarLeaves.get(hostLeaf) ?? collapsed?.sidecarLeaf ?? null;
    this.restoreCollapsedPlex(hostLeaf);
    this.deleteSidecarOwner(hostLeaf);
    if (leaf) {
      try { leaf.detach(); } catch { /* already detached */ }
    }
    if (session.linkedDocumentLeaf === leaf) {
      session.linkedDocumentLeaf = null;
      session.preferences.documentSyncMode = "off";
    }
    if (persist) {
      session.preferences.sidecarOpen = false;
      session.persist();
    }
    this.notifySidecar();
  }

  /**
   * Stop managing/synchronizing the companion leaf but leave that native Obsidian leaf open.
   * This path is also used when K-Plex itself closes: the user's document is content, not disposable
   * plugin chrome, so closing the graph must never close the note that happened to be beside it.
   */
  private async releaseSidecar(hostLeaf: WorkspaceLeaf, persist = true): Promise<void> {
    const session = this.documentSession(hostLeaf); if (!session) return ;
    const collapsed = this.collapsedPlexHosts.get(hostLeaf);
    const leaf = this.sidecarLeaves.get(hostLeaf) ?? collapsed?.sidecarLeaf ?? null;
    this.restoreCollapsedPlex(hostLeaf);
    this.deleteSidecarOwner(hostLeaf);
    if (!leaf) return;

    // Releasing a K-Plex view must not disturb a separately pinned/recent note-tab link. Only the
    // document leaf owned by this sidecar is allowed to change synchronization state.
    if (session.linkedDocumentLeaf === leaf) {
      session.linkedDocumentLeaf = null;
      session.preferences.documentSyncMode = "off";
    }
    session.preferences.sidecarOpen = false;
    session.lastDocumentLeaf = leaf;
    if (persist) session.persist();
    this.notifySidecar();
  }

  async detachSidecar(hostLeaf: WorkspaceLeaf): Promise<void> {
    await this.releaseSidecar(hostLeaf, true);
  }

  /** Ordinary toggle preserves existing behavior; modifier-opening also folds the completed Plex group. */
  async toggleSidecar(hostLeaf: WorkspaceLeaf, page: GraphPage, maximize = false): Promise<void> {
    if (this.isSidecarOpen(hostLeaf)) await this.closeSidecar(hostLeaf);
    else await this.openSidecar(hostLeaf, page, maximize);
  }

  async moveSidecar(hostLeaf: WorkspaceLeaf, position: SidecarPosition, page: GraphPage): Promise<void> {
    const session = this.documentSession(hostLeaf); if (!session) return ;
    if (hostLeaf.view.getViewType() === KPLEX_SIDEPANEL_VIEW_TYPE || this.sidecarMovingHosts.has(hostLeaf)) return;
    this.sidecarMovingHosts.add(hostLeaf);
    try {
      if (this.isPlexFoldedForSidecar(hostLeaf)) await this.expandPlexFromSidecar(hostLeaf);

      const previousSidecar = this.validateSidecarLeaf(hostLeaf);
      const wasOpen = previousSidecar !== null && this.adjacentPosition(hostLeaf, previousSidecar) !== null;
      session.preferences.sidecarPosition = position;

      if (!wasOpen || !previousSidecar) {
        session.persist();
        this.notifySidecar();
        return;
      }

      const currentPosition = this.adjacentPosition(hostLeaf, previousSidecar);
      if (currentPosition === position) {
        session.persist();
        this.notifySidecar();
        return;
      }

      // Measure the exact K-Plex + companion workspace footprint before changing the split tree.
      // Creating the replacement first prevents a zero-width intermediate pane; restoring the saved
      // rectangle after the old leaf detaches prevents repeated moves from donating space to a third
      // workspace group.
      const preservedFootprint = this.sidecarFootprint(hostLeaf, previousSidecar);
      const replacement = this.createSidecarLeaf(hostLeaf, position);
      this.setSidecarOwner(hostLeaf, replacement);
      session.preferences.sidecarOpen = true;
      session.preferences.documentSyncMode = "pinned";
      session.linkedDocumentLeaf = replacement;
      session.lastDocumentLeaf = replacement;

      try {
        await this.openPageInSidecarLeaf(replacement, page, undefined, hostLeaf);
        const actualPosition = this.adjacentPosition(hostLeaf, replacement);
        if (actualPosition) session.preferences.sidecarPosition = actualPosition;
        if (this.leafIsAttached(previousSidecar)) previousSidecar.detach();
        if (preservedFootprint) await this.restoreSidecarFootprint(hostLeaf, replacement, preservedFootprint);
        session.persist();
      } catch (error) {
        try { if (this.leafIsAttached(replacement)) replacement.detach(); } catch { /* best effort */ }
        if (this.leafIsAttached(previousSidecar)) {
          this.setSidecarOwner(hostLeaf, previousSidecar);
          session.linkedDocumentLeaf = previousSidecar;
          session.lastDocumentLeaf = previousSidecar;
          const previousPosition = this.adjacentPosition(hostLeaf, previousSidecar);
          if (previousPosition) session.preferences.sidecarPosition = previousPosition;
          session.preferences.sidecarOpen = true;
          session.preferences.documentSyncMode = "pinned";
        } else {
          this.deleteSidecarOwner(hostLeaf);
          session.linkedDocumentLeaf = null;
          session.preferences.sidecarOpen = false;
          session.preferences.documentSyncMode = "off";
        }
        session.persist();
        this.notifySidecar();
        throw error;
      }

      this.notifySidecar();
    } finally {
      this.sidecarMovingHosts.delete(hostLeaf);
    }
  }

  /**
   * Update a managed adjacent companion only when its actual target differs. A same-file view
   * toggle keeps its chosen representation, while another follower still receives genuine target
   * navigation. Captured leaf, file path/incarnation and request identity fence awaited mode and
   * settings work against navigation, rename, detachment, replacement and plugin unload.
   * Native opens on one managed leaf are serialized: Obsidian can coalesce an overlapping
   * newer open before it actually displays that target. Superseded queued requests never open.
   */
  async syncSidecarToPage(hostLeaf: WorkspaceLeaf, page: DocumentTarget, destination?: WorkspaceLeaf, intent?: DocumentOpenIntent): Promise<void> {
    if (page.file && !canIndexPath(this.app, page.file.path) || page.url && !canIndexNodePath(this.app, page.url)) return;
    if (page.url && isObsidianUri(page.url)) return;
    const session = this.documentSession(hostLeaf); if (!session) return ;
    if (this.unloading || !this.leafIsAttached(hostLeaf)) return;
    const managed = this.validateSidecarLeaf(hostLeaf);
    const leaf = destination ?? managed;
    const settling = managed === leaf && this.sidecarMovingHosts.has(hostLeaf);
    if (!leaf || !this.leafIsAttached(leaf) || managed === leaf && !this.adjacentPosition(hostLeaf, leaf)
      && !settling || this.isManagedSidecarLeaf(leaf) && managed !== leaf) return;
    const hostView = hostLeaf.view, revision = session.revision;
    const file = page.file;
    const filePath = file?.path;
    const youtubePlayer = managed === leaf && Boolean(page.url && youtubeEmbed(page.url));
    const ownedPrevious = this.passiveSidecarSyncRequests.get(hostLeaf);
    const previous = this.nativeDocumentRequests.get(leaf);
    // Native openFile can publish its destination after await; another same-target observation
    // must join that pending request rather than start a coalesced open with an early completion.
    if (!intent && ownedPrevious === previous && previous?.leaf === leaf && (previous.pending || this.leafDisplaysPage(leaf, page, youtubePlayer)) && previous.file === file
      && previous.filePath === filePath && previous.url === page.url) return;
    // Publish the completion lease before invoking native code, including synchronous host echoes.
    let completeNative!: () => void;
    const nativeCompletion = new Promise<void>(/** Resolve on success or failure so a rejected predecessor cannot poison newer navigation. */ resolve => { completeNative = resolve; });
    // Activation can expose the destination's existing file before openFile publishes its target.
    // Retain both that identity and an older in-flight target, without suppressing unrelated user navigation.
    const pendingNativeFile = previous?.leaf === leaf && previous.pending ? previous.nativeFile : null;
    const previousNativeFile = this.fileForLeaf(leaf) ?? pendingNativeFile;
    const previousNativeUrl = previous?.pending ? previous.nativeUrl : this.webViewerUrlForLeaf(leaf);
    const request = { leaf, file, filePath, url: page.url, pending: true, nativeCompletion,
      nativeFile: pendingNativeFile ?? previousNativeFile, previousNativeFile, nativeUrl: previousNativeUrl, previousNativeUrl };
    this.passiveSidecarSyncRequests.set(hostLeaf, request);
    this.nativeDocumentRequests.set(leaf, request);
    /** Only this exact live destination and canonical file incarnation may finish passive work. */
    const stillCurrent = (): boolean => !this.unloading
      && this.passiveSidecarSyncRequests.get(hostLeaf) === request
      && this.nativeDocumentRequests.get(leaf) === request
      && hostLeaf.view === hostView && !session.disposed && session.revision === revision
      && (managed === leaf ? this.sidecarLeaves.get(hostLeaf) === leaf : !this.isManagedSidecarLeaf(leaf))
      && (intent || managed === leaf || this.documentSyncTargetLeaf(hostLeaf) === leaf)
      && this.leafIsAttached(hostLeaf) && this.leafIsAttached(leaf)
      && (managed !== leaf || Boolean(this.adjacentPosition(hostLeaf, leaf)))
      && (!file || (file.path === filePath && this.app.vault.getFileByPath(filePath ?? "") === file));
    try {
      if (previous?.leaf === leaf && previous.pending) await previous.nativeCompletion;
      // A popout's newly split empty view can still belong to the main document. Publish the
      // request first so newer navigation can retire it, then require settled adjacency below.
      if (settling && !this.adjacentPosition(hostLeaf, leaf)) await this.waitForWorkspaceLayout(hostLeaf);
      if (!stillCurrent()) return;
      // A -> B -> A can return to the opening file after retiring A's original mode work.
      // Finish that owned initial representation without reopening; unrelated same-file
      // observations continue to preserve the user's representation.
      if (!intent && this.leafDisplaysPage(leaf, page, youtubePlayer) && (managed !== leaf || !file || pendingNativeFile !== file)) return;
      request.nativeFile = file;
      request.nativeUrl = page.url;
      if (managed === leaf || page.url || intent?.sourceMode !== undefined) await this.openPageInSidecarLeaf(leaf, page, stillCurrent, hostLeaf, intent);
      else if (file) await leaf.openFile(file, {active: intent?.active ?? false, ...(intent?.subpath ? {eState: {subpath: intent.subpath}} : {})});
      // Only native open/mode work belongs to the queue. A slow settings write must not
      // hold the next foreground target after the native destination has settled.
      completeNative();
      if (!stillCurrent() || !this.leafDisplaysPage(leaf, page, youtubePlayer)) return;
      if (intent?.active) await this.app.workspace.revealLeaf(leaf);
      // Persist actual content identity so startup reconnects to the remembered adjacent tab.
      session.persist();
    } finally {
      // A failed or retired open must not permanently suppress a later navigation to this target.
      request.pending = false;
      completeNative();
    }
  }


  /** Open a captured native file or unresolved link without waiting for complete graph publication. */
  async openFileInKplex(file: FilePlexNode, target: FilePlexTarget): Promise<void> {
    const path = file instanceof TFolder ? file === this.app.vault.getRoot() ? "folder:/" : `folder:${file.path}` : file.path, native = "source" in file ? null : file;
    const nativePath = native?.path;
    const source = "source" in file ? file.source : null, sourcePath = source?.path;
    /** A retired native/source identity or a newly resolved placeholder cannot inherit this request. */
    const current = (): boolean => !this.unloading && (native
      ? native.path === nativePath && (native instanceof TFolder ? native === this.app.vault.getRoot() ? this.app.vault.getRoot() : this.app.vault.getFolderByPath(nativePath ?? "") : this.app.vault.getFileByPath(path)) === native
      : Boolean(source && source.path === sourcePath && this.app.vault.getFileByPath(sourcePath ?? "") === source
        && !this.app.metadataCache.getFirstLinkpathDest(path, sourcePath ?? "")));
    if (!await this.whenInitialized() || !current()) return;
    if (native instanceof TFolder) this.index.primeSavedNavigation([path]);
    if (!native && !this.index.get(path)) this.index.insertVirtualPage(path);
    const workspace = this.app.workspace;
    const environment = readObsidianPresentationEnvironment();
    let leaf: WorkspaceLeaf | undefined;
    if (environment.device === "phone" || target === "sidepanel") {
      await this.activateSidepanel();
      leaf = workspace.getLeavesOfType(KPLEX_SIDEPANEL_VIEW_TYPE)[0];
    } else {
      if (target === "reuse") {
        const leaves = workspace.getLeavesOfType(KPLEX_VIEW_TYPE);
        leaf = leaves.find(candidate => candidate === workspace.getMostRecentLeaf()) ?? leaves[0];
      }
      if (!leaf) {
        this.rememberDocumentLeaf(workspace.getMostRecentLeaf());
        leaf = target === "window" && environment.device === "desktop" ? workspace.getLeaf("window")
          : target === "split" ? workspace.getLeaf("split", "vertical") : workspace.getLeaf("tab");
        await leaf.setViewState({type: KPLEX_VIEW_TYPE, state: {plexSession: {version: 1, centerPath: path}}, active: true});
      }
    }
    const view = leaf?.view;
    // The native shell opens before React subscribes to navigation. Retain the requested file
    // until this exact incarnation's consumers are mounted, including warm split/popout creation.
    if (view instanceof KplexView || view instanceof KplexSidepanelView) await view.waitUntilReady();
    if (leaf && leaf.view === view && current()) await this.focusInKplex(path, leaf);
  }

  /** Native .canvas files still open normally; this explicit command opens an independent K-Plex document. */
  async openElasticInKplex(file: TFile, origin?: WorkspaceLeaf): Promise<void> {
    if (!canIndexPath(this.app, file.path)) return;
    if (!await this.whenInitialized() || this.unloading || file.extension.toLowerCase() !== "canvas"
      || this.app.vault.getFileByPath(file.path) !== file) return;
    if (readObsidianPresentationEnvironment().device === "phone") {
      await this.activateSidepanel();
      const leaf = this.app.workspace.getLeavesOfType(KPLEX_SIDEPANEL_VIEW_TYPE)[0];
      if (leaf?.view instanceof KplexSidepanelView) await leaf.view.waitUntilReady();
      if (leaf && !this.unloading && this.app.vault.getFileByPath(file.path) === file)
        await this.documentSession(leaf)?.openElasticFile?.(file);
      return;
    }
    await this.createPlexTab("tab", origin, {plexSession: {version: 1, plexView: {version: 1, id: ELASTIC_VIEW_ID}, elastic: {path: file.path}}});
  }

  /** Open a separate exploration from this captured canonical node in the invoking tab group. */
  async openNewElasticFrom(page: GraphPage, host: WorkspaceLeaf): Promise<void> {
    if (page.transient || page.file && this.app.vault.getFileByPath(page.file.path) !== page.file) return;
    await this.createPlexTab("tab", host, {plexSession: {version: 1, centerPath: page.path, plexView: {version: 1, id: ELASTIC_VIEW_ID}}});
  }

  /** Generic opening follows device defaults; an explicit tab command reuses this native path. */
  async activateView(explicitSurface?: "leaf"): Promise<void> {
    if (!await this.whenInitialized() || this.unloading) return;
    // Phones intentionally route the generic/open-ribbon action to the sidepanel. Tablets retain
    // the normal graph tab because there is enough screen real-estate to make that useful.
    const environment = readObsidianPresentationEnvironment();
    const target = explicitSurface ?? primaryOpenSurface(environment, this.settings.startInPopout);
    if (target === "sidepanel") {
      await this.activateSidepanel();
      return;
    }
    this.rememberDocumentLeaf(this.app.workspace.getMostRecentLeaf());
    let leaf = this.app.workspace.getLeavesOfType(KPLEX_VIEW_TYPE)[0];
    if (!leaf) {
      if (target === "popout") {
        try { leaf = this.app.workspace.getLeaf("window"); }
        catch { leaf = this.app.workspace.getLeaf(true); }
      } else {
        leaf = this.app.workspace.getLeaf(true);
      }
      await leaf.setViewState({ type: KPLEX_VIEW_TYPE, active: true });
    }
    this.restorePlexFoldBeforeReveal(leaf);
    await this.app.workspace.revealLeaf(leaf);
  }

  /** Open a finite native calendar without requiring index readiness or reading note bodies. */
  openDailyNoteCalendar(hostLeaf: WorkspaceLeaf, surfaceId: string, path: string): void {
    const configuration = readDailyPinSettings(this.app);
    if (!configuration) {new Notice(this.translator("daily.configure"));return;}
    const owner = hostLeaf.view.containerEl, doc = owner.ownerDocument, generation = this.actionSurfaceHosts.get(surfaceId)?.generation;
    const current = /** Calendar navigation belongs to this exact canvas document and action registration. */ (): boolean => !this.unloading && owner.isConnected && owner.ownerDocument === doc
      && (generation === undefined || this.isActionSurfaceCurrent(surfaceId, generation)) && dailyNotesSettingsCurrent(this.app, configuration);
    const file = this.app.vault.getFileByPath(path), initial = file ? dailyNoteDate(this.app, file) : null;
    const dialog = new DailyNoteCalendarModal(this.app, this.translator, hostLeaf, initial ?? calendarDayKey(new Date()), current,
      /** Explicit selection rechecks native identity and configuration before navigation or creation. */ (date, entries) => {void this.navigateDailyNote(date, entries, hostLeaf, surfaceId, current)
        .catch(/** No failed calendar lookup silently creates a replacement note. */ error => {console.error("K-Plex daily date navigation failed", error);if (current()) new Notice(this.translator("daily.lookupFailed"));});},
      /** The plugin unload/surface owner retires this popup exactly once. */ () => this.actionDialogs.delete(dialog));
    this.actionDialogs.set(dialog, {surfaceId, generation});dialog.open();
  }

  /** Existing historical daily notes win over a new canonical path. Missing days require explicit consent. */
  private async navigateDailyNote(date: string, entries: readonly DailyNoteEntry[], hostLeaf: WorkspaceLeaf, surfaceId: string, current: () => boolean): Promise<void> {
    const settings = readDailyPinSettings(this.app), path = dailyNotePath(this.app, date, settings), day = calendarDay(date);
    if (!current() || !settings || !path || !day) return;
    const entry = dailyEntryForDate(this.app, entries, date), exact = this.app.vault.getFileByPath(path);
    let existing = entry && dailyNoteDate(this.app, entry.file, settings) === date ? entry.file : exact;
    if (!existing) {
      // A note may have arrived in a historical subfolder after the popup inventory. Recheck
      // that explicit date before asking to create a canonical-path duplicate.
      const refreshed = await collectDailyNotes(this.app, current);if (!refreshed || !current()) return;
      existing = dailyEntryForDate(this.app, refreshed, date)?.file ?? null;
    }
    if (existing?.extension === "md") {const indexed = this.index.get(existing.path);await this.finishNewRelatedNode(indexed?.file === existing ? indexed : this.index.insertCreatedFile(existing), hostLeaf, "follow", current);return;}
    const generation = this.actionSurfaceHosts.get(surfaceId)?.generation;
    const dialog = new CreatePeriodicNoteModal(this, "", path, hostLeaf, current, /** Native close releases this exact creation prompt. */ () => this.actionDialogs.delete(dialog),
      /** Core Daily Notes and the shared automation receipt own template expansion for the chosen date. */ async accepted => {
        const valid = (): boolean => accepted() && current() && dailyNotesSettingsCurrent(this.app, settings) && dailyNotePath(this.app, date) === path;
        if (!valid()) return null;
        const file = await this.createDailyNoteFile(path, valid, day.getTime());
        if (!file && valid()) throw new Error(this.translator("pins.createFailed"));
        return file && valid() ? this.index.insertCreatedFile(file) : null;
      }, this.dailyNoteCreationGapOffer(path, hostLeaf, surfaceId, current));
    this.actionDialogs.set(dialog, {surfaceId, generation});dialog.open();
  }

  /** One guarded offer serves calendar creation and the configured Daily Notes pin. No links are written here. */
  private dailyNoteCreationGapOffer(path: string, hostLeaf: WorkspaceLeaf, surfaceId: string, current: () => boolean): DailyCreationGapOffer {
    return {
      load: async alive => {
        const settings = readDailyPinSettings(this.app), today = calendarDayKey(new Date());
        if (!settings || !current() || !alive() || dailyNotePath(this.app, today, settings) !== path || this.app.vault.getFileByPath(path)) return null;
        const valid = /** Midnight or a changed Daily Notes configuration retires this creation offer. */ (): boolean => !this.unloading && current() && calendarDayKey(new Date()) === today
          && dailyNotesSettingsCurrent(this.app, settings) && dailyNotePath(this.app, today, settings) === path;
        const entries = await collectDailyNotes(this.app, () => alive() && valid());if (!entries || !alive() || !valid()) return null;
        const nearest = todayJournalGap(entries, today, today), file = nearest?.file;
        if (!file) return null;
        const previousPath = file.path;
        return {label: file.basename, current: /** A deleted/replaced candidate or newly arrived yesterday requires a fresh review. */ () => valid()
          && file.path === previousPath && this.app.vault.getFileByPath(previousPath) === file && dailyNoteDate(this.app, file, settings) === nearest.date
          && !this.app.vault.getFileByPath(dailyNotePath(this.app, shiftCalendarDay(today, -1), settings) ?? "")};
      },
      open: /** Recheck historical subfolders too: yesterday may have arrived while the template ran. */ async (page, alive) => {
        const today = calendarDayKey(new Date()), date = page.file && dailyNoteDate(this.app, page.file);
        const valid = /** No rollover or retired prompt can authorize a late chronological offer. */ (): boolean => current() && alive() && calendarDayKey(new Date()) === today;
        if (date !== today || !valid()) return;
        const entries = await collectDailyNotes(this.app, valid);
        if (!entries || !valid() || !todayJournalGap(entries.filter(/** Today now exists because this prompt just created it. */ row => row.date !== today), today, today)) return;
        await this.openDailyNoteGapLink(page, "previous", hostLeaf, surfaceId, valid);
      },
    };
  }

  /** Known daily connectors suppress their chronological side without depending on view layout or ontology role. */
  dailyNoteGapDirections(page: GraphPage): JournalDirection[] {
    if (!page.file) return [];
    const date = dailyNoteDate(this.app, page.file);if (!date) return [];
    const linked: string[] = [];
    for (const relation of page.neighbours.values()) {
      const file = relation.target.file, target = file && dailyNoteDate(this.app, file);
      if (target && this.index.isConnected(page, relation.target.path)) linked.push(target);
    }
    return missingJournalDirections(date, linked);
  }

  /** Find the nearest existing earlier/later journal note, then reuse the shared reviewed link composer. */
  async openDailyNoteGapLink(page: GraphPage, direction: JournalDirection, hostLeaf: WorkspaceLeaf, surfaceId: string, current: () => boolean): Promise<void> {
    const file = page.file, settings = readDailyPinSettings(this.app), date = file && dailyNoteDate(this.app, file, settings);
    if (!file || !settings || !date || !current()) return;
    const path = file.path;
    const valid = /** Async folder traversal cannot replace the clicked source or borrow another canvas. */ (): boolean => !this.unloading && current() && file.path === path
      && this.app.vault.getFileByPath(path) === file && dailyNotesSettingsCurrent(this.app, settings) && dailyNoteDate(this.app, file, settings) === date;
    const entries = await collectDailyNotes(this.app, valid);if (!entries || !valid()) return;
    const nearest = adjacentJournalEntry(entries, date, direction), candidate = nearest && dailyEntryForDate(this.app, entries, nearest.date);
    if (!candidate) {new Notice(this.translator(direction === "previous" ? "daily.noPrevious" : "daily.noNext"));return;}
    const origin = this.index.get(path) ?? page;
    if (!this.dailyNoteGapDirections(origin).includes(direction) || this.index.isConnected(origin, candidate.file.path)) return;
    const indexed = this.index.get(candidate.file.path), target = indexed?.file === candidate.file ? indexed : this.index.insertCreatedFile(candidate.file);
    const remembered = this.settings.dailyNoteLinkFields[direction], assigned = this.ontologyRoleForField(remembered);
    const role = assigned === "parent" || assigned === "child" || assigned === "left" || assigned === "right" || assigned === "previous" || assigned === "next" ? assigned : direction;
    const field = assigned === role ? remembered : this.defaultOntologyField(role);
    const generation = this.actionSurfaceHosts.get(surfaceId)?.generation;
    const dialog = this.openRelationModal({mode: "create", origin, fixedTarget: target, semanticRole: role, hostLeaf,
      invocation: {current: valid, additiveOnly: true, initialOntology: field,
        onOntologySelected: /** Chronological field memory is independent of the field's semantic direction. */ async selected => {
          this.settings.dailyNoteLinkFields = {...this.settings.dailyNoteLinkFields, [direction]: selected};await this.saveSettings(false, false);
        },
        onClosed: /** Shared composer dismissal retires only this surface-owned dialog. */ () => this.actionDialogs.delete(dialog)}});
    this.actionDialogs.set(dialog, {surfaceId, generation});
  }

  /** Missing periodic pins use explicit creation consent and the shared native opening control. */
  openPeriodicPinCreation(id: string, path: string, hostLeaf: WorkspaceLeaf, current: () => boolean, surfaceId: string): void {
    if (this.unloading || !current()) return;
    const owner = hostLeaf.view.containerEl, doc = owner.ownerDocument, generation = this.actionSurfaceHosts.get(surfaceId)?.generation;
    const dialog = new CreatePeriodicNoteModal(this, id, path, hostLeaf,
      /** Creation consent belongs to this connected native canvas and generation. */ () => !this.unloading && current() && owner.isConnected && owner.ownerDocument === doc
        && (generation === undefined || this.isActionSurfaceCurrent(surfaceId, generation)),
      /** Native close and unload retire the same prompt. */ () => this.actionDialogs.delete(dialog), undefined, this.dailyNoteCreationGapOffer(path, hostLeaf, surfaceId, current));
    this.actionDialogs.set(dialog, {surfaceId, generation, hostLeaf}); dialog.open();
  }

  /** Create only the currently resolved missing destination; rollover or replacement requires new consent. */
  async createPeriodicPinNote(id: string, path: string, current: () => boolean): Promise<GraphPage | null> {
    const row = this.readSavedPins().find(/** A fixed pin never gains periodic creation capability. */ item => item.id === id);
    if (!current() || !row?.period || row.state !== "missing" || row.path !== path || !path.endsWith(".md")) return null;
    if (row.period === "day" && this.settings.periodicPinSettings.day.useDailyNotes) {
      const file = await this.createDailyNoteFile(path, /** Native creation and post-write effects retain the clicked pin's consent. */ () => !this.unloading && current()
        && this.settings.periodicPinSettings.day.useDailyNotes
        && this.readSavedPins().some(item => item.id === id && item.period === "day" && item.path === path && (item.state === "missing" || item.state === "ready")));
      if (!file && current()) throw new Error(this.translator("pins.createFailed"));
      return file ? this.index.insertCreatedFile(file) : null;
    }
    const separator = path.lastIndexOf("/");
    const folder = separator < 0 ? "" : path.slice(0, separator);
    const name = path.slice(separator + 1, -3);
    const file = await this.createNewFileInFolder(name, "markdown", folder, /** Recheck local date and settings after ancestor creation. */ () => !this.unloading && current()
      && this.readSavedPins().some(item => item.id === id && item.period === row.period && item.path === path && item.state === "missing"));
    return file ? this.index.insertCreatedFile(file) : null;
  }

  /** Create an additional Plex tab at the captured host; commands retain the adjacent-group default. */
  async createPlexTab(placement: "split" | "tab" = "split", hostLeaf?: WorkspaceLeaf, state?: Record<string, unknown>): Promise<void> {
    const openingView = hostLeaf?.view, openingDocument = openingView?.containerEl.ownerDocument;
    if (!await this.whenInitialized() || this.unloading || hostLeaf && (!this.leafIsAttached(hostLeaf) || hostLeaf.view !== openingView || hostLeaf.view.containerEl.ownerDocument !== openingDocument)) return;
    this.rememberDocumentLeaf(this.app.workspace.getMostRecentLeaf());
    const leaf = placement === "tab" ? this.createTabInPlexGroup(hostLeaf)
      : hostLeaf && hostLeaf.view.getViewType() !== KPLEX_SIDEPANEL_VIEW_TYPE
        ? this.app.workspace.createLeafBySplit(hostLeaf, "vertical", false) : this.app.workspace.getLeaf("split");
    await leaf.setViewState({ type: KPLEX_VIEW_TYPE, active: true, ...(state ? {state} : {}) });
    await this.app.workspace.revealLeaf(leaf);
  }

  /** Activate the native K-Plex sidepanel and report host-opening failures through localized notices. */
  async activateSidepanel(): Promise<void> {
    if (!await this.whenInitialized() || this.unloading) return;
    this.rememberDocumentLeaf(this.app.workspace.getMostRecentLeaf());
    let leaf: WorkspaceLeaf | null = this.app.workspace.getLeavesOfType(KPLEX_SIDEPANEL_VIEW_TYPE)[0] ?? null;
    if (!leaf) {
      leaf = this.app.workspace.getRightLeaf(false);
      if (!leaf) {
        new Notice(this.translator("notice.sidepanelUnavailable"), 2200);
        return;
      }
      await leaf.setViewState({ type: KPLEX_SIDEPANEL_VIEW_TYPE, active: true });
    }

    // Match Excalidraw's proven mobile sidepanel lifecycle. During Obsidian startup a leaf can
    // already have the right serialized type while leaf.view is still a generic ItemView. A
    // second active setViewState materializes the registered view constructor on that first tap.
    let view = leaf.view;
    if (!(view instanceof KplexSidepanelView)) {
      await leaf.setViewState({ type: KPLEX_SIDEPANEL_VIEW_TYPE, active: true });
      view = leaf.view;
    }
    await this.app.workspace.revealLeaf(leaf);
    if (Platform.isMobile) {
      // Mobile sidebars sometimes commit their expanded/collapsed state one frame after the view
      // state changes. Revealing again on the next frame makes the first command invocation
      // deterministic instead of requiring a second tap.
      await new Promise<void>((resolve) => window.requestAnimationFrame(() => resolve()));
      await this.app.workspace.revealLeaf(leaf);
    }
    if (!(view instanceof KplexSidepanelView)) {
      await new Promise<void>((resolve) => window.requestAnimationFrame(() => resolve()));
      await leaf.setViewState({ type: KPLEX_SIDEPANEL_VIEW_TYPE, active: true });
      view = leaf.view;
      await this.app.workspace.revealLeaf(leaf);
    }
    if (view instanceof KplexSidepanelView) await view.waitUntilReady();
  }

  /** Activate K-Plex in a supported native popout and localize failure feedback without changing platform availability policy. */
  async activateViewInPopout(): Promise<void> {
    if (!await this.whenInitialized() || this.unloading) return;
    this.rememberDocumentLeaf(this.app.workspace.getMostRecentLeaf());
    try {
      const leaf = this.app.workspace.getLeaf("window");
      await leaf.setViewState({ type: KPLEX_VIEW_TYPE, active: true });
      await this.app.workspace.revealLeaf(leaf);
    } catch {
      new Notice(this.translator("notice.popoutUnavailable"), 2200);
    }
  }

  /** Usage-list actions reuse scoped Plex navigation or the existing new-document-tab action.
   * Multiple Plex views select the most recent native Plex leaf, then an existing main/side view.
   * Listing itself never invokes this path; only explicit user navigation may acquire a neighborhood. */
  async openOntologyUsageDocument(path:string,plex:boolean):Promise<void> {
    const file=this.app.vault.getFileByPath(path);if(!file)return;
    if(!plex){await this.openFileInNewTab(file);return;}
    const leaves=[...this.app.workspace.getLeavesOfType(KPLEX_VIEW_TYPE),...this.app.workspace.getLeavesOfType(KPLEX_SIDEPANEL_VIEW_TYPE)];
    const recent=this.app.workspace.getMostRecentLeaf();
    await this.focusInKplex(file.path,leaves.find(/** Prefer exact recent native ownership when several Plexes exist. */ leaf=>leaf===recent)??leaves[0]);
  }

  /** Route explicit URI opens through the same view and host identity checks as native navigation. */
  private async openNodeDeepLink(params: Parameters<typeof resolveNodeDeepLink>[1]): Promise<void> {
    if (!await this.whenInitialized() || this.unloading) return;
    if (!this.layoutReady) await new Promise<void>(resolve => this.layoutReadyWaiters.add(resolve));
    if (this.unloading) return;
    const target = resolveNodeDeepLink(this.app, params);
    if (target && "canvas" in target) {
      await this.openElasticInKplex(target.canvas);
      return;
    }
    if (target && "native" in target) {
      await this.openFileInKplex(target.native, "reuse");
      return;
    }
    if (target) {
      const {tagPath} = target;
      if (!this.index.getVaultSearchPage(tagPath)?.isTag) await this.startIndexPreparation();
      if (this.unloading) return;
      if (this.index.getVaultSearchPage(tagPath)?.isTag) {
        await this.activateView();
        const workspace = this.app.workspace;
        const leaves = [...workspace.getLeavesOfType(KPLEX_VIEW_TYPE), ...workspace.getLeavesOfType(KPLEX_SIDEPANEL_VIEW_TYPE)];
        const leaf = leaves.find(candidate => candidate === workspace.getMostRecentLeaf()) ?? leaves[0];
        const view = leaf?.view;
        if (view instanceof KplexView || view instanceof KplexSidepanelView) await view.waitUntilReady();
        if (leaf && leaf.view === view && !this.unloading) await this.focusInKplex(tagPath, leaf);
        return;
      }
    }
    new Notice(this.translator("copyLink.deepLinkUnavailable"));
  }

  /** Reveal an explicit destination using native availability; selected scopes prepare after acceptance. */
  async focusInKplex(path: string, hostLeaf?: WorkspaceLeaf): Promise<void> {
    if (!hostLeaf) {
      if (this.app.workspace.getLeavesOfType(KPLEX_VIEW_TYPE).length + this.app.workspace.getLeavesOfType(KPLEX_SIDEPANEL_VIEW_TYPE).length > 1) return;
      await this.activateView();hostLeaf = this.app.workspace.getLeavesOfType(KPLEX_VIEW_TYPE)[0] ?? this.app.workspace.getLeavesOfType(KPLEX_SIDEPANEL_VIEW_TYPE)[0];
    }
    const session = this.documentSession(hostLeaf), file = this.app.vault.getFileByPath(path);
    const page = file || path.startsWith("tag:") ? this.index.getVaultSearchPage(path, file ?? undefined) : this.index.get(path);
    const folder = page?.isFolder ? graphFolder(this.app, page) : null, folderPath = folder?.path;
    if (!hostLeaf || !session || !page || file && page.file !== file || page.isFolder && !folder) return;
    await this.app.workspace.revealLeaf(hostLeaf);
    if (!this.unloading && this.documentSession(hostLeaf) === session && this.app.vault.getFileByPath(path) === file
      && (!folder || folder.path === folderPath && graphFolder(this.app, page) === folder)) this.notifyNavigation(path, hostLeaf, true);
  }

  /** Explicitly open and reveal a native document, superseding passive work on that exact leaf. */
  async openInDocumentLeaf(file: TFile, hostLeaf?: WorkspaceLeaf): Promise<void> {
    if (!canIndexPath(this.app, file.path)) return;
    if (!hostLeaf) {await this.openFileInNewTab(file);return;}
    const session = this.documentSession(hostLeaf); if (!session) return ;
    this.validateLinkedDocumentLeaf(hostLeaf);
    const leaf = session.linkedDocumentLeaf ?? this.findRecentDocumentLeaf(hostLeaf) ?? this.app.workspace.getLeaf("split");
    session.lastDocumentLeaf = leaf;
    await this.syncSidecarToPage(hostLeaf, {file, url: null}, leaf, {active: true});
  }

  /** Open a captured section's exact native source/anchor; queued work retains file-incarnation guards. */
  async openSection(page: GraphPage, hostLeaf?: WorkspaceLeaf): Promise<void> {
    const session = this.documentSession(hostLeaf); if (!session) return ;
    const sourcePath = page.transient?.sourcePath;
    const subpath = page.transient?.subpath;
    if (!sourcePath || !subpath) return;
    const file = this.app.vault.getFileByPath(sourcePath);
    if (!file || page.file && page.file !== file) return;
    this.validateLinkedDocumentLeaf(hostLeaf);
    const leaf = session.linkedDocumentLeaf ?? this.findRecentDocumentLeaf(hostLeaf) ?? this.app.workspace.getLeaf("split");
    session.lastDocumentLeaf = leaf;
    if (hostLeaf) await this.syncSidecarToPage(hostLeaf, {file, url: null}, leaf, {active: true, subpath});
  }


  /** Report native Web Viewer availability, excluding non-web targets when supplied. */
  canOpenUrlInWebViewer(url?: string): boolean {
    return isWebViewerAvailable(this.app, url);
  }

  /** Open a URL in the device browser, bypassing the optional internal Web Viewer. */
  openUrlInBrowser(url: string, ownerDocument = this.app.workspace.containerEl.ownerDocument): void {
    if (isObsidianUri(url)) {openExternalUrl(url, ownerDocument);return;}
    const viewWindow = ownerDocument.defaultView ?? window;
    viewWindow.open(url, "_blank", "noopener");
  }

  /** Open a URL in a dedicated native Web Viewer tab when that core view is enabled. */
  async openUrlInWebViewer(url: string): Promise<void> {
    if (isObsidianUri(url)) {openExternalUrl(url, this.app.workspace.containerEl.ownerDocument);return;}
    if (!isWebViewerAvailable(this.app)) {
      new Notice(this.translator("notice.webViewerUnavailable"), 2600);
      return;
    }
    let leaf: WorkspaceLeaf;
    try { leaf = this.app.workspace.getLeaf("tab"); }
    catch { leaf = this.app.workspace.getLeaf(true); }
    await leaf.setViewState({ type: "webviewer", state: { url, navigate: true }, active: true });
    await this.app.workspace.revealLeaf(leaf);
  }

  /** Open a graph page through its supported host target and localize product feedback; semantic identities remain unchanged. */
  async openPage(page: GraphPage, ownerDocument = this.app.workspace.containerEl.ownerDocument, options: { chooseFolder?: boolean; preserveCenter?: boolean; hostLeaf?: WorkspaceLeaf } = {}): Promise<void> {
    if (!canIndexNodePath(this.app, page.path)) return;
    if (page.url) {
      openExternalUrl(page.url, ownerDocument);
      return;
    }
    if (page.file) {
      await this.openInDocumentLeaf(page.file, options.hostLeaf);
      return;
    }
    if (page.isFolder || page.isTag) {
      new Notice(this.translator(page.isFolder ? "notice.folder" : "notice.tag", { name: page.isTag ? `#${page.name}` : page.name }), 1600);
      return;
    }
    if (this.isCanvasReadOnly(options.hostLeaf)) {new Notice(this.translator("vaultPolicy.writeBlocked")); return;}
    await this.createGhostNote(page, options.chooseFolder === true, options.preserveCenter === true, options.hostLeaf);
  }

  /** Render facets and styles under the same prepared policy, including during async refresh. */
  getViewSettings(surface: KplexViewSurface): KplexSettings {
    return effectiveViewSettings(this.index.withPreparedPresentationSettings(this.settings), surface, readObsidianPresentationEnvironment());
  }

  /** Capture the host device, independent of viewport width or selected Plex surface. */
  getTypographyDevice(): PersistedLayoutDeviceClass {
    return persistedLayoutDeviceClass(readObsidianPresentationEnvironment().device);
  }

  /** Stage only validated scalar device edits synchronously; the originating control owns its storage debounce. */
  stageTypographyOverride(device: PersistedLayoutDeviceClass, patch: Partial<TypographyValues>): void {
    this.settings.typographyProfiles = mergeTypographyOverride(this.settings.typographyProfiles, device, patch);
    this.index.notifyPresentation();
  }

  /** Persist latest staged preferences and surface storage failure without discarding the user's live edits. */
  async persistTypographySettings(): Promise<boolean> {
    try {
      await this.saveSettings(false);
      return true;
    } catch (error) {
      new Notice(this.translator("actions.saveFailed", { error: String(error) }));
      return false;
    }
  }

  /** Native Settings edits use the same device writer and canonical serialized persistence path. */
  async updateTypographyOverride(device: PersistedLayoutDeviceClass, patch: Partial<TypographyValues>): Promise<void> {
    this.stageTypographyOverride(device, patch);
    await this.persistTypographySettings();
  }

  /** Reset supported device fields to inheritance; a late preview save can persist but never recreate deleted overrides. */
  async resetTypographyOverride(device: PersistedLayoutDeviceClass, field?: TypographyField): Promise<void> {
    this.settings.typographyProfiles = resetDeviceTypography(this.settings.typographyProfiles, device, field);
    this.index.notifyPresentation();
    await this.persistTypographySettings();
  }

  getActiveLayoutProfile(surface: KplexViewSurface): KplexLayoutProfile {
    return activeLayoutProfile(this.settings, surface, readObsidianPresentationEnvironment());
  }

  /** Persist physical layout preferences and notify presentation without invalidating relationship evidence. */
  async updateLayoutProfile(surface: KplexViewSurface, patch: Partial<KplexLayoutProfile>): Promise<void> {
    const environment = readObsidianPresentationEnvironment();
    const key = layoutProfileKey(surface, environment);
    const current = activeLayoutProfile(this.settings, surface, environment);
    this.settings.layoutProfiles[key] = { ...current, ...patch };
    await this.saveSettings(false, false);
    this.index.notifyPresentation();
  }

  isPinned(path: string): boolean { return this.settings.pinnedNodes.some(pin => savedNodePath(pin) === path); }

  /** Canvas bookmarks open the document, even when the same file is also pinned as a graph node. */
  isElasticCanvasPinned(path: string): boolean {
    return this.settings.pinnedNodes.some(pin => isSavedCanvasDestination(pin) && pin.path === path);
  }

  /** Bookmark the captured native Canvas through the existing saved pins and settings owners. */
  async toggleElasticCanvasPin(file: TFile): Promise<boolean> {
    const entry: SavedCanvasDestination = {kind: "elastic-canvas", path: file.path};
    if (!isSavedCanvasDestination(entry) || this.app.vault.getFileByPath(entry.path) !== file) return false;
    this.settings.pinnedNodes = this.isElasticCanvasPinned(entry.path)
      ? this.settings.pinnedNodes.filter(pin => !isSavedCanvasDestination(pin) || pin.path !== entry.path)
      : [...this.settings.pinnedNodes, entry];
    await this.saveSettings(false, false);
    this.index.notifyPresentation();
    return true;
  }

  /** Register a verified saved document, sharing the bounded history and existing writer.
   * Restored tabs add a missing entry without reshuffling the user's existing chronology. */
  async recordElasticCanvasHistory(file: TFile, onlyIfMissing = false): Promise<void> {
    const entry: SavedCanvasDestination = {kind: "elastic-canvas", path: file.path};
    if (!isSavedCanvasDestination(entry) || this.app.vault.getFileByPath(entry.path) !== file) return;
    const history = this.settings.navigationHistory;
    const current = history.findIndex(other => sameSavedNavigationDestination(entry, other));
    if (current >= 0 && (onlyIfMissing || current === history.length - 1)) return;
    this.settings.navigationHistory = [...history.filter(other => !sameSavedNavigationDestination(entry, other)), entry].slice(-40);
    await this.saveSettings(false, false);
    this.index.notifyPresentation();
  }

  /** Resolve finite saved entries through one optional calendar/exact-file capability. No
   * symbolic descriptor is passed to source priming or coerced to a graph NodeId. */
  readSavedPins(pins = this.settings.pinnedNodes): ResolvedSavedPin[] {
    this.periodicPinRuntime ??= createPeriodicPinRuntime(this.app,
      /** Fixed placeholders/tags/URLs retain their behavior; native files may predate hydration. */ path => !!this.index?.get(path) || this.app.vault.getFileByPath(path) !== null,
      /** Each activation and display snapshot captures the current local clock independently. */ () => Date.now());
    return resolveSavedPins(pins, this.settings.periodicPinSettings, this.periodicPinRuntime)
      .filter(pin => !pin.path || canIndexNodePath(this.app, pin.path));
  }

  /** Preview remains read-only even before the corresponding pin has been enabled. */
  previewPeriodicPin(period: PinPeriod): ResolvedSavedPin {return this.readSavedPins([{kind: "periodic", period}])[0] ?? {id: "periodic:" + period, entry: {kind: "periodic", period}, state: "missing", period, path: null};}

  /** Persist only this period's configuration/opt-in membership through the existing writer;
   * fixed entries, other periods and future settings fields retain their data and saved order. */
  async updatePeriodicPin(period: PinPeriod, patch: Partial<PeriodicPinConfiguration>, enabled?: boolean): Promise<void> {
    const current = this.settings.periodicPinSettings;
    this.settings.periodicPinSettings = {...current, [period]: {...current[period], ...patch}};
    if (enabled !== undefined) this.settings.pinnedNodes = setPeriodicPinEnabled(this.settings.pinnedNodes, period, enabled);
    await this.saveSettings(false, false);this.refreshPeriodicPins();this.index.notifyPresentation();
  }

  /** Retire the one bounded main-window clock, including plugin unload with popouts open. */
  private stopPeriodicPinTimer(): void {
    if (this.periodicPinTimer !== null) window.clearTimeout(this.periodicPinTimer);this.periodicPinTimer = null;
  }

  /** Rollover/reveal changes labels only, never attention/history/files/semantics. Disabled
   * periodic pins allocate no timer; explicit activation always re-resolves independently. */
  private refreshPeriodicPins(): void {
    this.stopPeriodicPinTimer();
    if (this.unloading || !this.settings.pinnedNodes.some(isPeriodicPin)) {this.periodicPinSignature = null;return;}
    const signature = JSON.stringify(this.readSavedPins().filter(/** Only symbolic destinations need calendar refresh. */ row => row.period)
      .map(/** Resume and configuration changes may alter path or availability. */ row => [row.id, row.path, row.state]));
    if (signature !== this.periodicPinSignature) {this.periodicPinSignature = signature;this.index?.notifyPresentation();}
    this.periodicPinTimer = window.setTimeout(/** Re-enter the same owner after a bounded wait. */ () => {
      this.periodicPinTimer = null;this.refreshPeriodicPins();
    }, 60_000);
  }

  /** Recheck the complete captured saved order before one serialized settings write. Concurrent
   * additions/removals/reorders cancel instead of publishing an old filtered toolbar collection. */
  async movePinned(move: SavedPinMove): Promise<boolean> {
    const next = moveSavedPin(this.settings.pinnedNodes, move);if (!next) return false;
    this.settings.pinnedNodes = next;await this.saveSettings(false, false);this.index.notifyPresentation();return true;
  }

  /** Remove one saved occurrence without materializing or acquiring its unavailable destination. */
  async removePinnedEntry(id: string): Promise<void> {
    const rows = savedPinEntries(this.settings.pinnedNodes);if (!rows.some(/** A retired occurrence cannot authorize another entry's removal. */ row => row.id === id)) return;
    this.settings.pinnedNodes = rows.filter(/** Remove exactly the selected occurrence, including a missing destination. */ row => row.id !== id).map(/** Preserve original descriptor fields and fixed-path spelling. */ row => row.entry);
    await this.saveSettings(false, false);this.index.notifyPresentation();
  }

  /** Capture the invoking view with the note bookmark and remove by its semantic path. */
  async togglePinned(destination: SavedNodeDestination): Promise<void> {
    this.settings.pinnedNodes = this.isPinned(destination.path)
      ? this.settings.pinnedNodes.filter(item => savedNodePath(item) !== destination.path)
      : [...this.settings.pinnedNodes, destination];
    await this.saveSettings(false, false);
    this.index.notify();
  }

  /** Open the existing note-type editor and expose only its lifecycle handle to the surface owner. */
  openNoteTypeModal(page: GraphPage, onClosed?: () => void): NoteTypeModal | null {
    if (!page.file || page.file.extension !== "md") return null;
    const modal = new NoteTypeModal(this, page.file, page.noteType, () => {this.actionDialogs.delete(lifetime);onClosed?.();});
    const lifetime = {close: () => modal.retire()};this.actionDialogs.set(lifetime, {});
    modal.open(); return modal;
  }

  /** Selector edits share the existing exact-file metadata queue with structural tag drops. */
  editNoteType(file: TFile, field: string, opening: NoteTypeSelection, value: string | null, removeOld: boolean, current: () => boolean, stamp?: Readonly<{mtime: number; size: number}>, defaults?: readonly NodeProperty[]): Promise<boolean> {
    const expected = defaults && JSON.stringify(defaults);
    return this.structuralDropOwner().editNoteType(file, field, opening, value, removeOld, /** A changed configuration requires a fresh preview, never a silent successful no-op. */ () => {
      if (this.unloading || !current()) return false;
      if (expected !== undefined && expected !== JSON.stringify(nodePropertyRows(this.settings.noteTypeProperties, value ?? ""))) throw new Error(this.translator("nodeProperties.changed"));
      return true;
    }, stamp, defaults);
  }

  /** Missing-tag maintenance adds membership without canonicalizing or otherwise replacing the valid selector. */
  ensureNoteTypeTag(file: TFile, field: string, opening: NoteTypeSelection, current: () => boolean, stamp: Readonly<{mtime: number; size: number}>): Promise<boolean> {
    return this.structuralDropOwner().ensureTypeMembership(file, field, opening, () => !this.unloading && current(), stamp);
  }

  /** The native core Properties action remains unavailable for synthetic or non-Markdown nodes. */
  canShowNodeProperties(page: GraphPage): boolean {return !page.transient && page.file?.extension === "md" && canShowFileProperties(this.app);}

  /** Supply the clicked file directly to the same action used by Obsidian's Show file properties command. */
  async showNodeProperties(page: GraphPage, hostLeaf?: WorkspaceLeaf): Promise<void> {if (!this.isCanvasReadOnly(hostLeaf) && this.canShowNodeProperties(page) && page.file) await showFileProperties(this.app, page.file);}

  /** Physical Markdown notes with configured type defaults can request an explicit initialization preview. */
  canInitializeNodeProperties(page: GraphPage): boolean {return !page.transient && page.file?.extension === "md" && nodePropertyRows(this.settings.noteTypeProperties, page.noteType ?? "").length > 0;}

  /** Open the selected type's existing native settings editor in the requesting document's theme scope. */
  openNoteTypeSettings(value: string, sourceScope: HTMLElement, previewPath?: string): boolean {return !this.unloading && (this.settingsTab?.openNoteTypeEditor(value, sourceScope, previewPath) ?? false);}

  /** Native review shells remain plugin-owned even when launched from Settings or the Command Palette. */
  openNoteTypeReview(file?: TFile, onClosed?: () => void, hostLeaf?: WorkspaceLeaf): NoteTypeReviewModal | null {
    if (this.isCanvasReadOnly(hostLeaf)) {new Notice(this.translator("vaultPolicy.writeBlocked")); return null;}
    if (this.unloading || file && (file.extension !== "md" || this.app.vault.getFileByPath(file.path) !== file)) return null;
    const modal = new NoteTypeReviewModal(this, file, () => {this.actionDialogs.delete(modal);onClosed?.();});
    this.actionDialogs.set(modal, {});modal.open();return modal;
  }

  /** Optional defaults share the tag/drop queue; recheck configured fields before the native callback. */
  addNoteTypeProperties(file: TFile, field: string, opening: NoteTypeSelection, rows: readonly NodeProperty[], current: () => boolean): Promise<boolean> {
    const expected = JSON.stringify(rows);
    return this.structuralDropOwner().addNoteProperties(file, field, opening, rows, () => !this.unloading && current()
      && expected === JSON.stringify(nodePropertyRows(this.settings.noteTypeProperties, opening.value ?? "")));
  }

  /** Open the native field selector and expose its close boundary to an optional action session. */
  openAddToOntologyModal(field: string, onSaved?: () => void, onClosed?: () => void): AddToOntologyModal | null {
    if (!field.trim()) return null;
    const dialog = new AddToOntologyModal(this, field.trim(), onSaved, onClosed);
    dialog.open(); return dialog;
  }

  /** Assign a physical field and optional partner atomically, retaining independent unrelated settings.
   * The opening field and chosen partner are compared again inside the existing queue; an old
   * modal cannot steal a newly paired field or silently move its counterpart to another role. */
  async assignFieldToOntology(field:string,role:OntologyAssignmentRole,partner?:string|null,
    expected:OntologyConfiguration=ontologyConfiguration(this.settings),current:()=>boolean=this.receivedSettingsOwner('hierarchy')):Promise<StyleCommitResult> {
    const normalized=normalizeFieldName(field),openingPair=expected.pairs.get(normalized);
    const selected=partner===undefined?openingPair?.partner??null:partner;
    return this.updateOntologyConfiguration(/** Validate both edited endpoints against the latest committed projection. */ source=>{
      const latest=ontologyConfiguration(source);
      for(const endpoint of [field,...(selected?[selected]:[])]){
        const key=normalizeFieldName(endpoint);
        if(expected.roles.get(key)!==latest.roles.get(key)||!appearanceThemes.themeValuesEqual(expected.pairs.get(key),latest.pairs.get(key))){const error=new Error(this.translator('settings.ontology.conflict'));error.name='SettingsConflictError';throw error;}
      }
      return assignOntologyField(source,field,role,selected);
    },current);
  }

  /** Submit a finite field/pair intent through the existing settings queue, never an arbitrary UI mutation.
   * Compare all affected raw endpoint declarations at queue acceptance; unrelated field edits merge.
   * Once accepted, dismissal cannot cancel storage or replay an already committed operation. */
  async editOntologyConfiguration(edit:OntologyEdit,expected:OntologyConfigurationInput,current:()=>boolean,previousField?:string):Promise<StyleCommitResult> {
    const opening=structuredClone(expected),submitted={...edit};
    const renamed=edit.kind==='assign'&&previousField&&previousField!==edit.field?previousField:undefined;
    const previous=ontologyConfiguration(opening).pairs.get(normalizeFieldName(renamed??edit.field));
    const endpoints=[...new Set([edit.field,...(renamed?[renamed]:[]),...(previous?[previous.partner]:[]),...(edit.kind==='assign'&&edit.partner?[edit.partner]:[])])];
    return this.updateOntologyConfiguration(/** Reauthorize affected declarations against the latest accepted durable snapshot. */ source=>{
      for(const field of endpoints)if(!appearanceThemes.themeValuesEqual(ontologyEndpointState(opening,field),ontologyEndpointState(source,field))){
        const error=new Error(this.translator('settings.ontology.conflict'));error.name='SettingsConflictError';throw error;
      }
      return applyOntologyEdit(source,submitted,renamed);
    },current,/** Move the literal description with the renamed assignment in the same settings write. */ source=>{
      if(submitted.kind==='remove')return editOntologyDescriptions(source.ontologyDescriptions,[{field:submitted.field,description:''}]);
      const description=submitted.description??(renamed?ontologyDescription(source.ontologyDescriptions,renamed):undefined);
      return editOntologyDescriptions(source.ontologyDescriptions,[...(renamed?[{field:renamed,description:''}]:[]),
        {field:submitted.field,description},...(submitted.partner?[{field:submitted.partner,description:submitted.partnerDescription}]:[])]);
    });
  }

  /** Commit one fully reviewed ontology batch through the same queue and durable writer as
   * native field edits. All endpoints are rechecked against the reconciled accepted source;
   * unrelated settings and unknown future keys remain owned by that source snapshot. */
  async editOntologyConfigurationBatch(edits:readonly OntologyBatchEdit[],expected:OntologyConfigurationInput,current:()=>boolean):Promise<StyleCommitResult> {
    const opening=prepareOntologyBatch(expected,edits),fields=[...new Set(opening.changes.flatMap(
      /** Include removed/renamed endpoints and both old/new pair members in the conflict fence. */ change=>[change.edit.field,...change.before.map(field=>field.name),...change.after.map(field=>field.name)]))];
    let accepted:OntologyBatchPlan|undefined;
    return this.updateOntologyConfiguration(/** The existing queue reconciles before running this callback. */ source=>{
      for(const field of fields)if(!appearanceThemes.themeValuesEqual(ontologyEndpointState(opening.input,field),ontologyEndpointState(source,field))){
        const error=new Error(this.translator('settings.ontology.conflict'));error.name='SettingsConflictError';throw error;
      }
      accepted=prepareOntologyBatch(source,opening.edits);
      const hierarchy={...source.hierarchy};for(const group of ONTOLOGY_GROUPS)hierarchy[group]=[...accepted.output.hierarchy[group]];return hierarchy;
    },current,/** Preparation and this description read occur synchronously in one queued acceptance. */ ()=>{
      if(!accepted)throw new Error('Ontology batch was not prepared');return accepted.output.ontologyDescriptions??{};
    });
  }

  private fieldAtEditorCursor(editor: Editor): string | null {
    const cursor = editor.getCursor();
    const line = editor.getLine(cursor.line);
    // Match classic ExcaliBrain's supported Dataview wrappers, but prefer the actual field whose
    // source span contains the cursor when K-Plex's parser can identify it.
    const parsed = parseBodyMetadata(line);
    const occurrence = parsed.inlineFieldOccurrences.find((item) => cursor.ch >= item.start && cursor.ch <= item.end)
      ?? parsed.inlineFieldOccurrences[parsed.inlineFieldOccurrences.length - 1];
    if (occurrence?.name) return occurrence.name;
    const re = /(?:^|[([])(?:==|\*\*|~~|\*|_|__)?([^:\]()]*?)(?:==|\*\*|~~|\*|_|__)?::/g;
    let match: RegExpExecArray | null;
    let last: RegExpExecArray | null = null;
    while ((match = re.exec(line)) !== null) last = match;
    if (last?.[1]?.trim()) return last[1].trim();
    // YAML property under the cursor is also eligible for ontology management.
    const yaml = line.match(/^\s*([^:#][^:]{0,120}):(?:\s|$)/);
    return yaml?.[1]?.trim() ?? null;
  }

  /** Register editor ontology actions with localized captions while preserving field values and action semantics. */
  private registerOntologyContextMenu(): void {
    this.registerEvent(this.app.workspace.on("editor-menu", (menu: Menu, editor: Editor, view: MarkdownView) => {
      if (!(view instanceof MarkdownView)) return;
      const field = this.fieldAtEditorCursor(editor);
      if (!field) return;
      menu.addItem((item) => item
        .setTitle(this.translator("ontology.contextMenu", { field }))
        .setIcon("network")
        .onClick(() => this.openAddToOntologyModal(field)));
    }));
  }

  private async refreshBookmarkedEntryPoints(): Promise<void> {
    const paths: string[] = [];
    type BookmarkItem = { type?: string; path?: string; items?: BookmarkItem[] };
    type InternalPlugin = {
      enabled?: boolean;
      _loaded?: boolean;
      instance?: { items?: BookmarkItem[] };
      loadData?: () => Promise<{ items?: BookmarkItem[] }>;
    };
    type Registry = { getPluginById?: (id: string) => InternalPlugin | undefined; plugins?: Record<string, InternalPlugin> };
    const registry = (this.app as unknown as { internalPlugins?: Registry }).internalPlugins;

    const collect = (items: BookmarkItem[] | undefined): void => {
      for (const item of items ?? []) {
        if (item.type === "file" && item.path && this.app.vault.getAbstractFileByPath(item.path)) {
          // Keep entry-point paths even while startup is displaying only a partial graph. search()
          // resolves them against the current index later, after full hydration has completed.
          paths.push(item.path);
        } else if (item.type === "folder" && item.path && this.app.vault.getAbstractFileByPath(item.path)) {
          paths.push(`folder:${item.path}`);
        }
        if (item.type === "group" || item.items) collect(item.items);
      }
    };

    try {
      const bookmarks = registry?.getPluginById?.("bookmarks") ?? registry?.plugins?.bookmarks;
      if (bookmarks && bookmarks.enabled !== false) {
        // Obsidian lazily loads the internal Bookmarks plugin. Match classic ExcaliBrain: load
        // its persisted data before inspecting nested groups rather than assuming instance.items
        // is already populated.
        if (!bookmarks._loaded && bookmarks.loadData) await bookmarks.loadData();
        collect(bookmarks.instance?.items);
      } else {
        // Older Obsidian releases used the Starred internal plugin. Its persisted format only
        // supplied file entry points in classic ExcaliBrain, but `collect` safely accepts groups
        // and folders too if they are present.
        const starred = registry?.getPluginById?.("starred") ?? registry?.plugins?.starred;
        if (starred?.loadData) collect((await starred.loadData())?.items);
      }
    } catch (error) {
      console.warn("K-Plex: unable to load Obsidian bookmarks", error);
    }

    if (this.index.setSearchEntryPoints([...new Set(paths)])) this.index.notify();
  }

  /** Release document listeners before hiding the menu, including reentrant native onHide callbacks. */
  dismissKplexMenu(): void {
    const menu = this.activeKplexMenu;
    const closedDocument = this.justClosedKplexMenu?.document;
    if (this.kplexMenuReleaseTimer !== null) closedDocument?.defaultView?.clearTimeout(this.kplexMenuReleaseTimer);
    this.kplexMenuReleaseTimer = null;
    this.activeKplexMenuDocument?.removeEventListener("pointerdown", this.kplexMenuOutsidePointerDown, true);
    this.activeKplexMenuDocument?.defaultView?.removeEventListener("keydown", this.kplexMenuEscapeKeyDown, true);
    closedDocument?.defaultView?.removeEventListener("keydown", this.kplexMenuEscapeKeyDown, true);
    this.justClosedKplexMenu = null;
    this.activeKplexMenuDocument = null;
    this.activeKplexMenu = null;
    this.activeKplexMenuLeaf = null;
    menu?.hide();
  }

  /** Track the originating Plex leaf explicitly: workspace focus may belong to another pane or window. */
  private trackKplexMenu(menu: Menu, ownerDocument: Document, hostLeaf: WorkspaceLeaf): void {
    this.dismissKplexMenu();
    this.activeKplexMenu = menu;
    this.activeKplexMenuDocument = ownerDocument;
    this.activeKplexMenuLeaf = hostLeaf;
    ownerDocument.addEventListener("pointerdown", this.kplexMenuOutsidePointerDown, true);
    // Obsidian's document capture scope hides the menu before later document listeners run.
    // Window capture must own cancellation first, or its Escape continues into native tab focus.
    ownerDocument.defaultView?.addEventListener("keydown", this.kplexMenuEscapeKeyDown, true);
    menu.onHide(/** Retain cancellation through this native dispatch, then release the exact menu's listeners. */ () => {
      if (this.activeKplexMenu !== menu) return;
      const closed = { leaf: this.activeKplexMenuLeaf, document: ownerDocument };
      this.justClosedKplexMenu = closed;
      this.activeKplexMenu = null;
      this.activeKplexMenuLeaf = null;
      this.activeKplexMenuDocument = null;
      ownerDocument.removeEventListener("pointerdown", this.kplexMenuOutsidePointerDown, true);
      const viewWindow = ownerDocument.defaultView;
      if (!viewWindow) { this.justClosedKplexMenu = null; return; }
      // The host's earlier window key listener hides the menu before ours runs. Keep this one
      // cancellation token until that event unwinds; pointer/Enter actions never restore focus.
      // Microtasks can run between native DOM listeners. A next-task release is required to
      // retain cancellation through the complete key dispatch, not merely this callback.
      this.kplexMenuReleaseTimer = viewWindow.setTimeout(/** Release cancelled/selected menu ownership without touching a replacement menu. */ () => {
        this.kplexMenuReleaseTimer = null;
        if (this.justClosedKplexMenu === closed) this.justClosedKplexMenu = null;
        if (this.activeKplexMenuDocument?.defaultView !== viewWindow) {
          viewWindow.removeEventListener("keydown", this.kplexMenuEscapeKeyDown, true);
        }
      }, 0);
    });
  }

  /** Present the shared tracked menu in the pointer event's owning document. */
  showKplexMenuAtMouseEvent(menu: Menu, event: MouseEvent, hostLeaf: WorkspaceLeaf): void {
    const ownerDocument = event.view?.document ?? document;
    this.dismissKplexMenu();
    menu.showAtMouseEvent(event);
    // Native show first resets its prior visibility. Track only the displayed lifetime so that
    // that initial hide cannot retire the new menu's Escape/outside listeners.
    this.trackKplexMenu(menu, ownerDocument, hostLeaf);
  }

  /** Present the shared tracked menu at a control's owner-document coordinates. */
  showKplexMenuAtPosition(menu: Menu, position: { x: number; y: number }, ownerDocument: Document, hostLeaf: WorkspaceLeaf): void {
    this.dismissKplexMenu();
    menu.showAtPosition(position, ownerDocument);
    this.trackKplexMenu(menu, ownerDocument, hostLeaf);
  }

  /** Open the native plugin settings tab, or display localized guidance when the host controller is unavailable. */
  openSettings(): void {
    if (!this.registerSettingsTab()) return;
    // Obsidian currently has no public Plugin API method for programmatically opening a
    // specific settings tab. Keep the internal bridge isolated and guarded so the rest of
    // K-Plex only relies on the public API surface.
    type SettingsController = { open?: () => void; openTabById?: (id: string) => void };
    const controller = (this.app as unknown as { setting?: SettingsController }).setting;
    if (controller?.open && controller.openTabById) {
      controller.open();
      controller.openTabById(this.manifest.id);
      return;
    }
    new Notice(this.translator("notice.openPluginSettings"), 3000);
  }

  /** All creation gestures share the React composer, including preselected gate/history endpoints. */
  openRelationModal(options: RelationModalOptions): NewRelatedNoteModal | RelationModal {
    const hostLeaf = options.hostLeaf, canEdit = this.captureCanvasEdit(hostLeaf);
    const track = (modal: NewRelatedNoteModal | RelationModal): void => {
      if (!canEdit()) {
        queueMicrotask(() => options.mode === "create" ? options.invocation?.onClosed?.() : options.onClosed?.());
        return;
      }
      if (hostLeaf) this.actionDialogs.set(modal, {hostLeaf});
      modal.open();
    };
    if (options.mode === "create") {
      const {invocation} = options;
      const modal = new NewRelatedNoteModal(this, options.origin, options.semanticRole, options.onCommitted, hostLeaf, options.fixedTarget, {
        ...invocation, current: () => canEdit() && invocation?.current?.() !== false,
        onClosed: () => {this.actionDialogs.delete(modal); invocation?.onClosed?.();},
      });
      track(modal); return modal;
    }
    const modal = new RelationModal(this, {...options, current: () => canEdit() && options.current?.() !== false,
      onClosed: () => {this.actionDialogs.delete(modal); options.onClosed?.();}});
    track(modal); return modal;
  }

  /** Use the native heading subpath when previewing an expanded document section. */
  triggerHoverPreview(page: GraphPage, targetEl: HTMLElement, event: MouseEvent | PointerEvent, sourcePath = ""): void {
    if (!page.file) return;
    this.app.workspace.trigger("hover-link", {
      event,
      source: KPLEX_VIEW_TYPE,
      hoverParent: this.hoverParent,
      targetEl,
      linktext: page.file.path + (page.transient?.kind === "section" ? page.transient.subpath ?? "" : ""),
      sourcePath,
    });
  }

  ontologyFieldsForRole(role: RelationshipRole): string[] {
    const h = ontologyConfiguration(this.settings).hierarchy;
    switch (role) {
      case "parent": return [...h.parents];
      case "child": return [...h.children];
      case "left": return [...h.leftFriends];
      case "right": return [...h.rightFriends];
      case "previous": return [...h.previous];
      case "next": return [...h.next];
    }
  }

  inverseRelationshipRole(role: RelationshipRole): RelationshipRole {
    if (role === "parent") return "child";
    if (role === "child") return "parent";
    if (role === "previous") return "next";
    if (role === "next") return "previous";
    return role;
  }

  inverseGateRole(role: GateRole): GateRole {
    if (role === "parent") return "child";
    if (role === "child") return "parent";
    return role;
  }

  ontologyRoleForField(field: string): OntologyAssignmentRole | null {
    const normalized = normalizeFieldName(field);
    const h = ontologyConfiguration(this.settings).hierarchy;
    const has = (items: readonly string[]) => items.some((item) => normalizeFieldName(item) === normalized);
    if (has(h.hidden)) return "hidden";
    if (has(h.parents)) return "parent";
    if (has(h.children)) return "child";
    if (has(h.leftFriends)) return "left";
    if (has(h.rightFriends)) return "right";
    if (has(h.previous)) return "previous";
    if (has(h.next)) return "next";
    if (has(h.exclusions)) return "excluded";
    return null;
  }

  inverseOntologyField(field: string, semanticRole: RelationshipRole): string {
    const paired = ontologyConfiguration(this.settings).pairs.get(normalizeFieldName(field));
    if (paired) return paired.partner;
    const group = this.ontologyRoleForField(field);
    const h = ontologyConfiguration(this.settings).hierarchy;
    switch (group) {
      case "parent": return this.defaultOntologyField("child");
      case "child": return this.defaultOntologyField("parent");
      case "previous": return h.next[0] ?? "next";
      case "next": return h.previous[0] ?? "previous";
      // Friend/challenger ontologies are symmetric in classic ExcaliBrain. Keep the same
      // property name when the relationship has to be stored on the opposite Markdown note.
      case "left":
      case "right": return field;
      default: return this.defaultOntologyField(this.inverseRelationshipRole(semanticRole));
    }
  }

  defaultOntologyField(role: RelationshipRole): string {
    const fields = this.ontologyFieldsForRole(role);
    const remembered = this.settings.relationDefaultFields?.[role]?.trim();
    if (remembered) {
      const canonical = fields.find((field) => normalizeFieldName(field) === normalizeFieldName(remembered));
      if (canonical) return canonical;
    }
    const preferred: Record<RelationshipRole, string[]> = {
      parent: ["parent", "parents"],
      child: ["child", "children"],
      left: ["friend", "friends", "jump", "jumps"],
      right: ["challenger", "opposes"],
      previous: ["previous", "prev"],
      next: ["next"],
    };
    for (const candidate of preferred[role]) {
      const found = fields.find((field) => normalizeFieldName(field) === candidate);
      if (found) return found;
    }
    return fields[0] ?? (role === "left" ? "friend" : role === "right" ? "challenger" : role);
  }

  /** Restore the generic command's own last role, revalidating its field against current vocabulary. */
  initialGenericRelationshipSelection(): GenericRelationshipSelection {
    const remembered = sanitizeGenericRelationshipSelection(this.settings.genericRelationshipSelection);
    const role = remembered?.role ?? "child";
    const field = remembered && this.ontologyRoleForField(remembered.field) === role
      ? this.ontologyFieldsForRole(role).find(/** Retain configured physical spelling after a case-insensitive match. */ candidate =>
        normalizeFieldName(candidate) === normalizeFieldName(remembered.field)) : undefined;
    return {role, field: field ?? this.defaultOntologyField(role)};
  }

  /** Persist only a successfully used generic-command tuple; failures never install a live draft. */
  async rememberGenericRelationshipOntology(role: RelationshipRole, field: string): Promise<void> {
    const submitted = sanitizeGenericRelationshipSelection({role, field});
    if (!submitted) throw new Error(this.translator("addRelated.enterOntologyField"));
    const current = this.receivedSettingsOwner("genericRelationshipSelection");
    await this.enqueueSettingsWrite(/** Validate again inside the shared writer after external settings/reassignment. */ async () => {
      if (this.unloading || !current()) throw new Error(this.translator("settingsSync.conflict"));
      const source = this.settingsForWrite(), configuration = ontologyConfiguration(source);
      const normalized = normalizeFieldName(submitted.field);
      if (configuration.roles.get(normalized) !== submitted.role) throw new Error(this.translator("settingsSync.conflict"));
      const field = configuration.hierarchy[ONTOLOGY_ROLE_GROUP[submitted.role]].find(/** Resolve one physical spelling, never rename a configured field. */ candidate =>
        normalizeFieldName(candidate) === normalized);
      if (!field) throw new Error(this.translator("settingsSync.conflict"));
      const selection = {role: submitted.role, field};
      if (source.genericRelationshipSelection?.role === selection.role && source.genericRelationshipSelection.field === selection.field) return;
      const next = {...source, genericRelationshipSelection: selection};
      await this.writeSettingsSnapshot(this.settingsSnapshotForPersistence(source.actionPreferencesFuture ?? source.actionPreferences, next));
      if (!this.unloading) this.settings.genericRelationshipSelection = selection;
    });
  }

  /** Remember explicit direction and lateral-family defaults through their existing workflow owner. */
  async rememberRelationshipOntology(role: RelationshipRole, rawField: string): Promise<string> {
    const trimmed = rawField.trim();
    if (!trimmed) return this.defaultOntologyField(role);
    const normalized = normalizeFieldName(trimmed);
    const existing = this.ontologyFieldsForRole(role).find((field) => normalizeFieldName(field) === normalized);
    const canonical=existing??trimmed;
    if(!existing)await this.assignFieldToOntology(canonical,role);
    let changed = this.settings.relationDefaultFields[role] !== canonical;
    if (changed) this.settings.relationDefaultFields = {...this.settings.relationDefaultFields, [role]: canonical};
    const side = role === "left" || role === "previous" ? "left" : role === "right" || role === "next" ? "right" : null;
    if (side) {
      const memory = this.settings.lateralCreationRoles ?? {left: "left", right: "right"};
      if (memory[side] !== role) {this.settings.lateralCreationRoles = {...memory, [side]: role};changed = true;}
    }
    if (changed) await this.saveSettings(false, false);

    return canonical;
  }

  /** Enumerate selectable relationship fields while preserving their configured direction. */
  allOntologyFields(): string[] {
    const h = ontologyConfiguration(this.settings).hierarchy;
    return [...h.parents, ...h.children, ...h.leftFriends, ...h.rightFriends, ...h.previous, ...h.next];
  }

  /** Collect vault/index counts on demand for the About vault dialog without changing graph state. */
  getVaultStatistics(): {
    indexStatus: string; markdownFiles: number; notes: number; excalidrawDrawings: number | null;
    urls: number; folders: number; tags: number; placeholders: number;
    attachments: number; images: number; video: number; otherAttachments: number;
    ontologyTotal: number; ontologyUsed: number;
  } {
    const markdownFiles = filterIndexFiles(this.app, this.app.vault.getMarkdownFiles());
    const excalidrawAvailable = this.isExcalidrawAvailable();
    const excalidrawDrawings = excalidrawAvailable
      ? markdownFiles.filter((file) => /\.excalidraw\.md$/i.test(file.path)
        || Boolean(this.app.metadataCache.getFileCache(file)?.frontmatter?.["excalidraw-plugin"])).length
      : null;
    const attachments = filterIndexFiles(this.app, this.app.vault.getFiles()).filter((file) => file.extension.toLowerCase() !== "md");
    const imageExtensions = new Set(["png", "jpg", "jpeg", "gif", "webp", "svg", "avif", "bmp", "heic", "heif"]);
    const videoExtensions = new Set(["mp4", "webm", "mov", "m4v", "avi", "mkv", "ogv"]);
    const images = attachments.filter((file) => imageExtensions.has(file.extension.toLowerCase())).length;
    const video = attachments.filter((file) => videoExtensions.has(file.extension.toLowerCase())).length;
    const pages = this.index.allPages();
    const vaultRoot = this.app.vault.getRoot();
    const folders = filterIndexFiles(this.app, this.app.vault.getAllLoadedFiles()).filter((item) => item instanceof TFolder && item !== vaultRoot).length;
    const tags = new Set<string>();
    for (const file of markdownFiles) {
      const cache = this.app.metadataCache.getFileCache(file);
      if (!cache) continue;
      for (const tag of getAllTags(cache) ?? []) tags.add(tag);
    }
    const ontologyNames = new Set(this.allOntologyFields().map(normalizeFieldName));
    const usedOntology = new Set<string>();
    for (const page of pages) {
      for (const relation of this.index.evidenceFrom(page.path)) {
        for (const evidence of relation.evidence) {
          if (!evidence.fieldName) continue;
          const normalized = normalizeFieldName(evidence.fieldName);
          if (ontologyNames.has(normalized)) usedOntology.add(normalized);
        }
      }
    }
    return {
      indexStatus: this.getIndexStatus().label,
      markdownFiles: markdownFiles.length,
      notes: markdownFiles.length - (excalidrawDrawings ?? 0),
      excalidrawDrawings,
      urls: pages.filter((page) => Boolean(page.url)).length,
      folders,
      tags: tags.size,
      placeholders: pages.filter((page) => !page.file && !page.url && !page.isFolder && !page.isTag).length,
      attachments: attachments.length,
      images,
      video,
      otherAttachments: attachments.length - images - video,
      ontologyTotal: ontologyNames.size,
      ontologyUsed: usedOntology.size,
    };
  }

  private referenceForPage(page: GraphPage, storageFile: TFile): string {
    if (page.file) return this.app.fileManager.generateMarkdownLink(page.file, storageFile.path);
    if (page.url) return page.url;
    return `[[${page.path}]]`;
  }

  /** Compare unresolved note spelling without guessing a basename or collapsing distinct file identities. */
  private normalizedNoteReferenceMatches(rawPath: string, targetPath: string): boolean {
    const reference = normalizePath(rawPath.split("#", 1)[0].trim()).replace(/\.md$/i, "");
    const target = normalizePath(targetPath).replace(/\.md$/i, "");
    if (!reference || !target) return false;
    return reference === target;
  }

  /** Resolved references use exact canonical paths; only an unresolved target allows extension normalization. */
  private valueContainsTarget(value: unknown, storageFile: TFile, target: GraphPage): boolean {
    const references = extractLinksFromValue(this.app, value, storageFile);
    return references.some(/** Host resolution supplies case-sensitive identities, never guessed basenames. */ path => this.referenceMatchesTarget(path, target));
  }

  /** Share exact canonical matching between membership and token-preservation validation. */
  private referenceMatchesTarget(path: string, target: GraphPage): boolean {
    if (target.url !== null) return path === target.url;
    return target.file ? path === target.path : this.normalizedNoteReferenceMatches(path, target.path);
  }

  /** Count every unrelated canonical reference occurrence through the shared parser/host resolver. */
  private nonTargetReferenceCounts(value: unknown, storageFile: TFile, target: GraphPage): Map<string, number> {
    const counts = new Map<string, number>();
    for (const path of iterateResolvedLinksFromValue(this.app, value, storageFile)) {
      if (!this.referenceMatchesTarget(path, target)) counts.set(path, (counts.get(path) ?? 0) + 1);
    }
    return counts;
  }

  /** Remove recognized matching link tokens, refusing grammar that cannot be transformed completely. */
  private stripTargetFromScalar(value: string, storageFile: TFile, target: GraphPage): string | null {
    if (!this.valueContainsTarget(value, storageFile, target)) return value;
    const tokens = /(\[\[[^\]]+\]\]|\[[^\]]*\]\([^)]+\)|(?:https?|obsidian):\/\/[^\s,;]+)/gi;
    const stripped = value.replace(tokens, /** A token may be removed only when all its references are the approved target. */ (token) => {
      if (!this.valueContainsTarget(token, storageFile, target)) return token;
      // A broad lexical token may enclose another reference. Never consume an unrelated link as
      // collateral damage; this grammar needs source editing rather than a guessed rewrite.
      if (extractLinksFromValue(this.app, token, storageFile).some(/** Reject collateral removal of another canonical target. */ path => !this.referenceMatchesTarget(path, target))) {
        throw new Error(this.translator("explain.removeUnsupported"));
      }
      return "";
    })
      .replace(/\s*[,;]\s*[,;]+/g, ", ")
      .replace(/^\s*[,;]\s*|\s*[,;]\s*$/g, "")
      .trim();
    if (stripped === value || this.valueContainsTarget(stripped, storageFile, target)) throw new Error(this.translator("explain.removeUnsupported"));
    const before = this.nonTargetReferenceCounts(value, storageFile, target);
    const after = this.nonTargetReferenceCounts(stripped, storageFile, target);
    if (before.size !== after.size || [...before].some(/** Every unrelated occurrence must survive transformation. */ ([path, count]) => after.get(path) !== count)) {
      throw new Error(this.translator("explain.removeUnsupported"));
    }
    return stripped || null;
  }

  /** Remove all matching references inside one selected property while preserving unrelated nested values. */
  private removeTargetFromValue(value: unknown, storageFile: TFile, target: GraphPage): unknown {
    if (!this.valueContainsTarget(value, storageFile, target)) return value;
    if (Array.isArray(value)) {
      const kept: unknown[] = [];
      for (const item of value) {
        const next = this.removeTargetFromValue(item, storageFile, target);
        if (next !== undefined) kept.push(next);
      }
      return kept.length ? kept : undefined;
    }
    if (typeof value === "string") return this.stripTargetFromScalar(value, storageFile, target) ?? undefined;
    if (isUnknownRecord(value)) {
      const kept: Record<string, unknown> = {};
      for (const [key, item] of Object.entries(value)) {
        const next = this.removeTargetFromValue(item, storageFile, target);
        // YAML keys are data, including "__proto__"; assignment must not invoke a prototype setter.
        if (next !== undefined) Object.defineProperty(kept, key, { value: next, enumerable: true, writable: true, configurable: true });
      }
      return Object.keys(kept).length ? kept : undefined;
    }
    return value;
  }

  /** Own the exact metadata/body observer; pending status is localized and never closes the composer early. */
  private async mutateRelationshipMetadata(file: TFile, fields: ReadonlySet<string>, mutate: (frontmatter: Record<string, unknown>) => void, targetPath: string, beforeMutation?: () => boolean): Promise<void> {
    const targetIdentity = this.app.vault.getFileByPath(targetPath);
    await writeRelationshipMetadata(this.app, file, fields, mutate, {
      /** Release this bounded observer independently of modal lifetime. */
      own: cancel => { this.relationshipWriteCancels.add(cancel); return () => { this.relationshipWriteCancels.delete(cancel); }; },
      /** The existing wait boundary reports a saved mutation awaiting its graph, not a failed write. */
      pending: () => { new Notice(this.translator("relation.savedUpdatePending"), 4000); },
      savedPendingMessage: () => this.translator("relation.savedUpdatePending"),
      /** Recheck exact pair authority after FileManager's awaited read and before any mutation. */
      current: () => !this.unloading && this.app.vault.getFileByPath(file.path) === file
        && this.app.vault.getFileByPath(targetIdentity?.path ?? targetPath) === targetIdentity
        && this.index.isSemanticWriteReady(file.path, targetIdentity?.path ?? targetPath)
        && beforeMutation?.() !== false,
      preparingMessage: () => this.translator("relation.preparingRelationship"),
    });
  }

  /** Prepare only this editable pair and reacquire pages before the first persistence effect. */
  private async prepareRelationshipMutation(sourcePath: string, targetPath: string,
    expectedSource: TFile | null = this.app.vault.getFileByPath(sourcePath),
    expectedTarget: TFile | null = this.app.vault.getFileByPath(targetPath),
  ): Promise<readonly [GraphPage, GraphPage]> {
    // A path can be reused while a composer or pair acquisition is awaiting. File identity is
    // bounded to this operation; the same renamed TFile follows its current physical path.
    sourcePath = expectedSource?.path ?? sourcePath;
    targetPath = expectedTarget?.path ?? targetPath;
    /** The same renamed file survives; path reuse by a replacement never does. */
    const current = (): boolean => !this.unloading
      && this.app.vault.getFileByPath(expectedSource?.path ?? sourcePath) === expectedSource
      && this.app.vault.getFileByPath(expectedTarget?.path ?? targetPath) === expectedTarget;
    if (!current() || !(await this.index.prepareRelationshipPair(sourcePath, targetPath)) || !current()) {
      throw new Error(this.translator("relation.preparingRelationship"));
    }
    sourcePath = expectedSource?.path ?? sourcePath;
    targetPath = expectedTarget?.path ?? targetPath;
    const source = this.index.get(sourcePath), target = this.index.get(targetPath);
    if (!source || !target || source.file !== expectedSource || target.file !== expectedTarget
      || !this.index.isSemanticWriteReady(sourcePath, targetPath)) throw new Error(this.translator("relation.preparingRelationship"));
    return [source, target];
  }

  /** After saving, only an actual canonical pair publication completes the mutation contract. */
  private async publishSavedRelationship(sourcePath: string, targetPath: string): Promise<void> {
    if (!(await this.index.prepareRelationshipPair(sourcePath, targetPath))) throw new SavedRelationshipPendingError(this.translator("relation.savedUpdatePending"));
  }

  /** Persist a selected ontology move and await metadata/body observations; optional policy consent
   * is rechecked inside the native read before changing properties. */
  private async writeRelationship(storageFile: TFile, target: GraphPage, field: string, referenceOverride?: string, beforeMutation?: () => boolean): Promise<void> {
    if (!this.index.isSemanticWriteReady(storageFile.path, target.path)
      && !(await this.index.prepareRelationshipPair(storageFile.path, target.path, this.index.get(target.path) ? undefined : target))) {
      throw new Error(this.translator("relation.preparingRelationship"));
    }
    // Keep the existing reactive metadata lane suppressed for this managed write. Source acquisition
    // observes actual Vault/MetadataCache events independently; the caller publishes only after the
    // exact current cache/body observer and canonical pair preparation have both completed.
    this.pruneManagedMetadataWrites();
    this.managedMetadataWrites.set(storageFile.path, Date.now() + 15000);
    const ontologyFields = new Set(this.allOntologyFields().map(normalizeFieldName));
    const desiredNormalized = normalizeFieldName(field);
    const reference = referenceOverride ?? this.referenceForPage(target, storageFile);

    await this.mutateRelationshipMetadata(storageFile, new Set([...ontologyFields, desiredNormalized]), (frontmatter: Record<string, unknown>) => {
      if (beforeMutation?.() === false) throw new Error(this.translator("addRelated.endpointChanged"));
      let desiredKey = field;
      for (const key of Object.keys(frontmatter)) {
        const normalizedKey = normalizeFieldName(key);
        if (!ontologyFields.has(normalizedKey)) continue;
        if (normalizedKey === desiredNormalized) desiredKey = key;
        const next = this.removeTargetFromValue(frontmatter[key], storageFile, target);
        if (next === undefined) delete frontmatter[key];
        else frontmatter[key] = next;
      }

      const current = frontmatter[desiredKey];
      if (current === undefined || current === null || current === "") {
        frontmatter[desiredKey] = [reference];
        return;
      }
      if (this.valueContainsTarget(current, storageFile, target)) return;
      if (Array.isArray(current)) frontmatter[desiredKey] = [...(current as unknown[]), reference];
      else frontmatter[desiredKey] = [current, reference];
    }, target.path, beforeMutation);
  }

  /** Append one explicit ontology through the existing metadata/publication owner, preserving other declarations and optional caller spelling. */
  private async addRelationshipOntology(storageFile: TFile, target: GraphPage, field: string, referenceOverride?: string, beforeMutation?: () => boolean, simpleProperty = false): Promise<void> {
    if (!this.index.isSemanticWriteReady(storageFile.path, target.path)
      && !(await this.index.prepareRelationshipPair(storageFile.path, target.path, this.index.get(target.path) ? undefined : target))) {
      throw new Error(this.translator("relation.preparingRelationship"));
    }
    // Connection details adds an additional ontology; it must not remove the same target from
    // other ontology properties or rewrite Markdown-body evidence.
    this.pruneManagedMetadataWrites();
    this.managedMetadataWrites.set(storageFile.path, Date.now() + 15000);
    const desiredNormalized = normalizeFieldName(field);
    const reference = referenceOverride ?? this.referenceForPage(target, storageFile);

    await this.mutateRelationshipMetadata(storageFile, new Set([desiredNormalized]), (frontmatter: Record<string, unknown>) => {
      if (beforeMutation?.() === false) throw new Error(this.translator("addRelated.endpointChanged"));
      this.appendRelationshipReference(frontmatter, storageFile, target, field, reference, simpleProperty);
    }, target.path, beforeMutation);
  }

  /** Append one requested reference without removing other properties, relationships or template metadata. */
  private appendRelationshipReference(frontmatter: Record<string, unknown>, storageFile: TFile, target: GraphPage, field: string, reference: string, simpleProperty = false): void {
    const desiredNormalized = normalizeFieldName(field);
    const keys = Object.keys(frontmatter).filter(/** Preserve the existing spelling of the requested property. */ key => normalizeFieldName(key) === desiredNormalized);
    const desiredKey = keys[0] ?? field;
    const current = frontmatter[desiredKey];
    if (simpleProperty && (keys.length > 1 || current !== undefined && current !== null && typeof current !== "string"
      && (!Array.isArray(current) || !current.every(/** Direction reversal cannot silently change the shape of a custom property. */ value => typeof value === "string")))) {
      throw new Error(this.translator("explain.removeUnsupported"));
    }
    if (current === undefined || current === null || current === "") {
      frontmatter[desiredKey] = [reference];
      return;
    }
    if (this.valueContainsTarget(current, storageFile, target)) return;
    if (Array.isArray(current)) frontmatter[desiredKey] = [...(current as unknown[]), reference];
    else frontmatter[desiredKey] = [current, reference];
  }

  private async clearFrontmatterRelationship(storageFile: TFile, target: GraphPage): Promise<void> {
    if (!this.index.isSemanticWriteReady(storageFile.path, target.path)
      && !(await this.index.prepareRelationshipPair(storageFile.path, target.path, this.index.get(target.path) ? undefined : target))) {
      throw new Error(this.translator("relation.preparingRelationship"));
    }
    this.pruneManagedMetadataWrites();
    this.managedMetadataWrites.set(storageFile.path, Date.now() + 15000);
    const ontologyFields = new Set(this.allOntologyFields().map(normalizeFieldName));
    await this.mutateRelationshipMetadata(storageFile, ontologyFields, (frontmatter: Record<string, unknown>) => {
      for (const key of Object.keys(frontmatter)) {
        if (!ontologyFields.has(normalizeFieldName(key))) continue;
        const next = this.removeTargetFromValue(frontmatter[key], storageFile, target);
        if (next === undefined) delete frontmatter[key];
        else frontmatter[key] = next;
      }
    }, target.path);
  }

  /** Create a relationship from a physical gate using the existing semantic-role and endpoint policy; localize user-visible validation. */
  async createRelationFromGate(origin: GraphPage, semanticRole: GateRole, selectedFile: TFile, selectedField: string): Promise<RelationshipWriteResult> {
    const selectedPage = this.index.get(selectedFile.path);
    if (!selectedPage) {
      new Notice(this.translator("notice.selectedNoteNotIndexed"), 2200);
      return { state: "unavailable" };
    }
    return this.createRelationToPage(origin, semanticRole, selectedPage, selectedField);
  }

  /** Execute two explicit Markdown declarations through the existing native metadata owners.
   * Source-ready edits retain normal forward replacement/append behavior. A just-created file
   * uses additive native writes after its exact-file template barrier, without awaiting indexing.
   * A partial receipt retains both approved file identities and retries only missing declarations. */
  private async writeReciprocalRelationship(origin: GraphPage, target: GraphPage, semanticRole: RelationshipRole,
    selectedField: string, storeOnTarget = false, referenceOverride?: string, sourceReady = true, additiveOnly = true,
    approvedFields?: ReciprocalOntologyFields | null, beforeMutation?: () => boolean): Promise<void> {
    const sourceFile = eligibleRelationshipOwner(this.app, origin), targetFile = eligibleRelationshipOwner(this.app, target);
    if (!sourceFile || !targetFile || sourceFile === targetFile) throw new Error(this.translator("reciprocal.requiresMarkdown"));
    const fields = reciprocalOntologyFields(ontologyConfiguration(this.settings), selectedField, semanticRole);
    if (!fields || approvedFields === null) throw new Error(this.translator("reciprocal.requiresInverse"));
    if (approvedFields && (approvedFields.forward !== fields.forward || approvedFields.inverse !== fields.inverse)) throw new Error(this.translator("addRelated.endpointChanged"));
    const forward = {file: sourceFile, target: targetFile, field: fields.forward};
    const inverse = {file: targetFile, target: sourceFile, field: fields.inverse};
    const first = storeOnTarget ? inverse : forward, second = storeOnTarget ? forward : inverse;
    /** Pairing and opt-in consent cannot be borrowed after a settings edit or plugin retirement. */
    const current = (): boolean => {
      if (this.unloading || beforeMutation?.() === false || this.settings.alsoWriteInverseOntology !== true) return false;
      const configured = reciprocalOntologyFields(ontologyConfiguration(this.settings), selectedField, semanticRole);
      return configured?.forward === fields.forward && configured.inverse === fields.inverse;
    };
    const receipt = createReciprocalWriteReceipt({app: this.app, first, second, current,
      failureMessage: /** Translate failure independently of the private native cause. */ () => this.translator("reciprocal.partial"),
      unavailableMessage: /** A retired receipt grants no fresh write approval. */ () => this.translator("addRelated.endpointChanged"),
      write: /** Each existing writer retains current-policy authority inside FileManager's awaited read. */ async (write, valid) => {
        const referenced = write.target === targetFile ? target : origin;
        const reference = write.file === sourceFile ? referenceOverride : undefined;
        if (sourceReady) {
          if (write.file === first.file && !additiveOnly) await this.writeRelationship(write.file, referenced, write.field, reference, valid);
          else await this.addRelationshipOntology(write.file, referenced, write.field, reference, valid, true);
          return;
        }
        const renderedReference = reference ?? this.referenceForPage(referenced, write.file);
        this.pruneManagedMetadataWrites();
        this.managedMetadataWrites.set(write.file.path, Date.now() + 15000);
        await this.app.fileManager.processFrontMatter(write.file, /** Preserve template and concurrent values through an exact native additive mutation. */ (frontmatter: Record<string, unknown>) => {
          if (!valid()) throw new Error(this.translator("addRelated.endpointChanged"));
          this.appendRelationshipReference(frontmatter, write.file, referenced, write.field, renderedReference, true);
        });
        if (!valid()) throw new SavedRelationshipPendingError(this.translator("relation.savedUpdatePending"));
        try { this.index.refreshVisibleHostMetadataPreviews(write.file.path, undefined, { owner: write.file, target: write.target, field: write.field }); }
        catch (error) { console.error("K-Plex saved reciprocal relationship preview refresh failed", error); }
      },
      afterWrites: sourceReady ? /** Publication may retry without repeating either durable native declaration. */ () => this.publishSavedRelationship(origin.path, target.path) : undefined,
    });
    await receipt.retry();
  }

  /** Persist under exact current pair authority. Native imports without removal authority reuse the existing append-only ontology owner; legacy callers retain automatic relink. */
  async createRelationToPage(origin: GraphPage, semanticRole: RelationshipRole, target: GraphPage, selectedField: string, referenceOverride?: string,
    additiveOnly = false, storeOnTarget = false, canEdit: () => boolean = () => true): Promise<RelationshipWriteResult> {
    const reciprocal = this.settings?.alsoWriteInverseOntology === true;
    const approvedFields = reciprocal ? reciprocalOntologyFields(ontologyConfiguration(this.settings), selectedField, semanticRole) : null;
    return this.index.withForegroundPriority(async () => {
      const originPath = origin.path;
      const targetPath = target.path;
      if (originPath === targetPath) return { state: "unavailable" };
      [origin, target] = await this.prepareRelationshipMutation(originPath, targetPath, origin.file, target.file);
      if (storeOnTarget && !eligibleRelationshipOwner(this.app, target)) throw new Error(this.translator("error.relationshipRequiresMarkdownEndpoint"));
      if (!canEdit() || reciprocal !== (this.settings?.alsoWriteInverseOntology === true)) throw new Error(this.translator("addRelated.endpointChanged"));
      if (reciprocal) {
        await this.writeReciprocalRelationship(origin, target, semanticRole, selectedField, storeOnTarget, referenceOverride, true, additiveOnly || storeOnTarget, approvedFields, canEdit);
        return {state: "saved-published", page: this.index.get(target.path) ?? target};
      }
      const gate = semanticRole === "parent" ? "top" : semanticRole === "child" ? "bottom" : semanticRole === "left" || semanticRole === "previous" ? "left" : "right";
      if (this.index.gateNeighbourPaths(origin, gate).has(target.path)) {
        new Notice(this.translator("notice.alreadyConnected"), 1800);
        return { state: "unavailable" };
      }

      // Legacy creation keeps its automatic-relink policy. An import without source removal
      // authority must instead append, even when this canonical pair already has another role.
      if (!additiveOnly && !storeOnTarget && this.index.isConnected(origin, target.path)) {
        const evidence = this.index.evidenceBetween(origin.path, target.path);
        // Inferred-only pairs get their first definition on the same owner as a new relationship.
        if (!evidence.length || evidence.some((item) => item.relationType === RelationType.DEFINED)) {
          return this.relinkCentralNeighbour(origin, target, semanticRole, selectedField, origin.neighbours.get(target.path)?.direction ?? null, null, canEdit);
        }
      }

      if (storeOnTarget) {
        const field = this.inverseOntologyField(selectedField, semanticRole);
        /** Explicit opposite-owner consent cannot cross native replacement, rename or pairing changes. */
        const current = (): boolean => canEdit() && !this.unloading && origin.path === originPath && target.path === targetPath
          && (!origin.file || origin.file.path === originPath && this.app.vault.getFileByPath(originPath) === origin.file)
          && target.file?.path === targetPath && this.app.vault.getFileByPath(targetPath) === target.file
          && this.inverseOntologyField(selectedField, semanticRole) === field;
        await this.addRelationshipOntology(target.file!, origin, field, undefined, current, true);
        if (!current()) throw new SavedRelationshipPendingError(this.translator("relation.savedUpdatePending"));
        await this.publishSavedRelationship(origin.path, target.path);
      } else if (origin.file?.extension === "md") {
        if (additiveOnly) await this.addRelationshipOntology(origin.file, target, selectedField, referenceOverride, canEdit);
        else await this.writeRelationship(origin.file, target, selectedField, referenceOverride, canEdit);
        await this.publishSavedRelationship(origin.path, target.path);
      } else if (target.file?.extension === "md") {
        const inverseField = this.inverseOntologyField(selectedField, semanticRole);
        if (additiveOnly) await this.addRelationshipOntology(target.file, origin, inverseField, undefined, canEdit);
        else await this.writeRelationship(target.file, origin, inverseField, undefined, canEdit);
        await this.publishSavedRelationship(target.path, origin.path);
      } else {
        new Notice(this.translator("notice.dragOriginRequiresMarkdownTarget"), 2800);
        return { state: "unavailable" };
      }
      return { state: "saved-published", page: this.index.get(target.path) ?? target };
    });
  }

  /** Append ontology evidence to a connection while preserving its existing sources and localizing validation/confirmation feedback. */
  async addOntologyToConnection(
    center: GraphPage,
    neighbour: GraphPage,
    semanticRole: RelationshipRole,
    selectedField: string,
    storagePathOverride: string | null = null,
    beforeMutation?: () => boolean,
  ): Promise<RelationshipWriteResult> {
    const reciprocal = this.settings?.alsoWriteInverseOntology === true;
    const approvedFields = reciprocal ? reciprocalOntologyFields(ontologyConfiguration(this.settings), selectedField, semanticRole) : null;
    const centerPath = center.path, neighbourPath = neighbour.path, centerNative = center.file, neighbourNative = neighbour.file;
    /** A child selector cannot retain its parent's consent or adopt a recreated native endpoint. */
    const current = (): boolean => !this.unloading && beforeMutation?.() !== false
      && (!centerNative || centerNative.path === centerPath) && (!neighbourNative || neighbourNative.path === neighbourPath)
      && this.app.vault.getFileByPath(centerPath) === centerNative && this.app.vault.getFileByPath(neighbourPath) === neighbourNative
      && reciprocal === (this.settings?.alsoWriteInverseOntology === true);
    return this.index.withForegroundPriority(async () => {
      if (!current()) throw new Error(this.translator("addRelated.endpointChanged"));
      [center, neighbour] = await this.prepareRelationshipMutation(center.path, neighbour.path, center.file, neighbour.file);
      if (!current()) throw new Error(this.translator("addRelated.endpointChanged"));
      const centerFile = center.file?.extension === "md" ? center.file : null;
      const neighbourFile = neighbour.file?.extension === "md" ? neighbour.file : null;
      if (!centerFile && !neighbourFile) {
        new Notice(this.translator("notice.relationshipNeedsMarkdown"), 2600);
        return { state: "unavailable" };
      }

      const candidates = this.index.relationshipStorageCandidates(center.path, neighbour.path);
      let storagePath: string | null = storagePathOverride && candidates.includes(storagePathOverride)
        ? storagePathOverride
        : (candidates.length > 0 ? candidates[0] : null);
      if (!storagePath) storagePath = centerFile?.path ?? neighbourFile?.path ?? null;

      if (reciprocal !== (this.settings?.alsoWriteInverseOntology === true)) throw new Error(this.translator("addRelated.endpointChanged"));
      if (reciprocal) {
        await this.writeReciprocalRelationship(center, neighbour, semanticRole, selectedField, storagePath === neighbourFile?.path, undefined, true, true, approvedFields, current);
        return {state: "saved-published", page: this.index.get(neighbour.path) ?? neighbour};
      }

      if (storagePath === centerFile?.path && centerFile) {
        await this.addRelationshipOntology(centerFile, neighbour, selectedField, undefined, current);
        if (!current()) throw new SavedRelationshipPendingError(this.translator("relation.savedUpdatePending"));
        await this.publishSavedRelationship(center.path, neighbour.path);
      } else if (storagePath === neighbourFile?.path && neighbourFile) {
        const inverseField = this.inverseOntologyField(selectedField, semanticRole);
        await this.addRelationshipOntology(neighbourFile, center, inverseField, undefined, current);
        if (!current()) throw new SavedRelationshipPendingError(this.translator("relation.savedUpdatePending"));
        await this.publishSavedRelationship(center.path, neighbour.path);
      } else if (centerFile) {
        await this.addRelationshipOntology(centerFile, neighbour, selectedField, undefined, current);
        if (!current()) throw new SavedRelationshipPendingError(this.translator("relation.savedUpdatePending"));
        await this.publishSavedRelationship(center.path, neighbour.path);
      } else if (neighbourFile) {
        const inverseField = this.inverseOntologyField(selectedField, semanticRole);
        await this.addRelationshipOntology(neighbourFile, center, inverseField, undefined, current);
        if (!current()) throw new SavedRelationshipPendingError(this.translator("relation.savedUpdatePending"));
        await this.publishSavedRelationship(center.path, neighbour.path);
      }
      return { state: "saved-published", page: this.index.get(neighbour.path) ?? neighbour };
    });
  }

  /** Capture a cache-only edit intent for a single document-property ontology or its configured
   * reciprocal pair. Menu checks never acquire sources; Save reauthorizes the exact pair. */
  captureConnectionOntologyChange(sourcePath: string, targetPath: string): ConnectionOntologyChange | null {
    const source = this.index.get(sourcePath), target = this.index.get(targetPath);
    if (!source || !target || source === target || source.isFolder || source.isTag || target.isFolder || target.isTag
      || source.transient || target.transient || this.app.vault.getFileByPath(sourcePath) !== source.file
      || this.app.vault.getFileByPath(targetPath) !== target.file) return null;
    const selection = selectConnectionOntology(this.index.evidenceBetween(sourcePath, targetPath), ontologyConfiguration(this.settings), sourcePath, targetPath);
    if (!selection) return null;
    const expectations: FrontmatterUnlinkExpectation[] = [];
    for (const declaration of selection.declarations) {
      const expected = this.captureFrontmatterUnlinkExpectation(declaration);
      if (!expected || expected.storage.extension !== "md" || selection.declarations.length === 2 && expected.target?.extension !== "md") return null;
      expectations.push(expected);
    }
    return {selection, expectations, configurationSignature: JSON.stringify(selection.declarations.map(
      /** Only the approved ontology endpoints participate; unrelated vocabulary edits remain mergeable. */
      declaration => ontologyEndpointState(this.settings, declaration.fieldName)))};
  }

  /** Replace only the approved property's references to this endpoint. Existing reciprocal
   * declarations are changed together, regardless of the separate new-link mirroring preference.
   * Native identity, exact property shape and the original/new vocabulary are fenced after reads;
   * retained two-file receipts retry missing writes without replaying a durable first replacement. */
  async changeConnectionOntology(approved: ConnectionOntologyChange, semanticRole: RelationshipRole, selectedField: string,
    beforeMutation: () => boolean): Promise<RelationshipWriteResult> {
    const selection = approved.selection, primary = selection.primary;
    const configuration = ontologyConfiguration(this.settings), field = selectedField.trim();
    if (configuration.roles.get(normalizeFieldName(field)) !== semanticRole) throw new Error(this.translator("addRelated.endpointChanged"));
    const paired = selection.declarations.length === 2;
    const fields = paired ? reciprocalOntologyFields(configuration, field, semanticRole) : {forward: field, inverse: field};
    if (!fields) throw new Error(this.translator("reciprocal.requiresInverse"));
    const replacementSignature = JSON.stringify([ontologyEndpointState(this.settings, fields.forward), ontologyEndpointState(this.settings, fields.inverse)]);
    const entries = selection.declarations.map(/** Keep one physical owner and original property per approved declaration. */ declaration => {
      const expected = approved.expectations.find(candidate => candidate.declarationKey === frontmatterDeclarationKey(declaration));
      if (!expected || expected.storage.extension !== "md" || paired && expected.target?.extension !== "md") throw new Error(this.translator("explain.removeSourceChanged"));
      const nextField = declaration === primary ? fields.forward : fields.inverse;
      const nextRole = configuration.roles.get(normalizeFieldName(nextField));
      if (nextRole !== "parent" && nextRole !== "child" && nextRole !== "left" && nextRole !== "right" && nextRole !== "previous" && nextRole !== "next") throw new Error(this.translator("reciprocal.requiresInverse"));
      return {declaration, expected, nextField, nextRole, observed: declaration};
    });
    /** Physical incarnations and selected vocabulary remain authoritative while queued writes await. */
    const current = (): boolean => !this.unloading && beforeMutation()
      && approved.configurationSignature === JSON.stringify(selection.declarations.map(declaration => ontologyEndpointState(this.settings, declaration.fieldName)))
      && replacementSignature === JSON.stringify([ontologyEndpointState(this.settings, fields.forward), ontologyEndpointState(this.settings, fields.inverse)])
      && entries.every(/** Neither a rename nor a replacement file inherits this dialog's approval. */ entry => entry.expected.storage.path === entry.expected.storagePath
        && (!entry.expected.target || entry.expected.target.path === entry.expected.targetPath)
        && this.app.vault.getFileByPath(entry.expected.storagePath) === entry.expected.storage
        && this.app.vault.getFileByPath(entry.expected.targetPath) === entry.expected.target);
    /** Approved replacements may leave a temporary mixed pair. Map only their exact expected
     * physical tuples back to the original intent before reusing the shared eligibility policy. */
    const declarationsCurrent = (): boolean => {
      if (!current()) return false;
      let exact = true;
      const observed = new Set<typeof entries[number]>();
      const evidence = this.index.evidenceBetween(primary.sourcePath, primary.targetPath).map(item => {
        if (item.sourceKind !== "frontmatter-ontology") return item;
        const entry = entries.find(candidate => frontmatterDeclarationKey(candidate.observed) === frontmatterDeclarationKey(item)
          && candidate.observed.fieldName === item.fieldName && candidate.observed.role === item.role);
        if (!entry) {exact = false; return item;}
        observed.add(entry); return entry.declaration;
      });
      return exact && observed.size === entries.length
        && selectConnectionOntology(evidence, ontologyConfiguration(this.settings), primary.sourcePath, primary.targetPath)?.signature === selection.signature;
    };
    /** Confirm all previously durable replacements before permitting the next owner or a retry. */
    const prepare = async (): Promise<void> => {
      if (!current()) throw new Error(this.translator("explain.removeSourceChanged"));
      await this.prepareRelationshipMutation(primary.sourcePath, primary.targetPath,
        this.app.vault.getFileByPath(primary.sourcePath), this.app.vault.getFileByPath(primary.targetPath));
      if (!declarationsCurrent()) throw new Error(this.translator("explain.removeSourceChanged"));
    };
    /** One native mutation preserves other properties, list members and all Markdown body data. */
    const replace = async (entry: typeof entries[number]): Promise<void> => {
      await prepare();
      const storage = entry.expected.storage, target = this.index.get(entry.expected.targetPath);
      if (!target || target.file !== entry.expected.target || !current()) throw new Error(this.translator("explain.removeSourceChanged"));
      const previousObserved = entry.observed;
      const oldName = normalizeFieldName(entry.declaration.fieldName), nextName = normalizeFieldName(entry.nextField);
      const ontology = new Set(this.allOntologyFields().map(normalizeFieldName));
      this.pruneManagedMetadataWrites(); this.managedMetadataWrites.set(storage.path, Date.now() + 15000);
      try {
        await this.mutateRelationshipMetadata(storage, new Set([oldName, nextName]), /** Reauthorize after FileManager's actual native read, before assigning either property. */ frontmatter => {
          const oldKeys = Object.keys(frontmatter).filter(key => normalizeFieldName(key) === oldName);
          const nextKeys = Object.keys(frontmatter).filter(key => normalizeFieldName(key) === nextName);
          if (!declarationsCurrent() || oldKeys.length !== 1 || oldKeys[0] !== entry.expected.fieldKey || nextKeys.length > 1
            || !this.valueContainsTarget(frontmatter[oldKeys[0]], storage, target)) throw new Error(this.translator("explain.removeSourceChanged"));
          for (const key of Object.keys(frontmatter)) {
            if (normalizeFieldName(key) !== oldName && ontology.has(normalizeFieldName(key)) && this.valueContainsTarget(frontmatter[key], storage, target)) {
              throw new Error(this.translator("explain.removeSourceChanged"));
            }
          }
          const next = this.removeTargetFromValue(frontmatter[oldKeys[0]], storage, target);
          const destination = nextKeys[0] ?? entry.nextField;
          const staged = {...frontmatter};
          if (next === undefined) delete staged[oldKeys[0]]; else staged[oldKeys[0]] = next;
          if (!Object.prototype.hasOwnProperty.call(staged, destination)) Object.defineProperty(staged, destination, {value: undefined, enumerable: true, configurable: true, writable: true});
          this.appendRelationshipReference(staged, storage, target, destination, this.referenceForPage(target, storage), true);
          if (next === undefined) delete frontmatter[oldKeys[0]]; else frontmatter[oldKeys[0]] = next;
          Object.defineProperty(frontmatter, destination, {value: staged[destination], enumerable: true, configurable: true, writable: true});
          entry.observed = {...entry.declaration, fieldName: destination, declaredRole: entry.nextRole,
            role: entry.declaration.declaredByPath === primary.sourcePath ? entry.nextRole : this.inverseRelationshipRole(entry.nextRole)};
        }, target.path, current);
      } catch (error) {
        // An unsaved native rejection retains the original intent; saved-pending writes are never replayed.
        if (!(error instanceof SavedRelationshipPendingError)) entry.observed = previousObserved;
        throw error;
      }
    };
    /** Publication confirms saved fields; it never turns a committed native replacement into an unsaved retry. */
    const publish = async (): Promise<void> => {
      try {
        await this.publishSavedRelationship(primary.sourcePath, primary.targetPath);
        if (!declarationsCurrent()) throw new SavedRelationshipPendingError(this.translator("relation.savedUpdatePending"));
      } catch (error) {
        if (error instanceof SavedRelationshipPendingError) throw error;
        const pending = new SavedRelationshipPendingError(this.translator("relation.savedUpdatePending"));
        // Retain the private failure for diagnostics without changing the already saved outcome.
        Object.defineProperty(pending, "cause", {value: error, configurable: true});
        throw pending;
      }
    };
    return this.index.withForegroundPriority(async () => {
      await prepare();
      if (entries.every(entry => normalizeFieldName(entry.nextField) === normalizeFieldName(entry.declaration.fieldName) && entry.nextRole === entry.declaration.declaredRole)) {
        return {state: "saved-published", page: this.index.get(primary.declaredTargetPath)!};
      }
      if (!paired) {
        await replace(entries[0]); await publish();
      } else {
        const first = entries.find(entry => entry.declaration === primary)!, second = entries.find(entry => entry !== first)!;
        const receipt = createReciprocalWriteReceipt({app: this.app,
          first: {file: first.expected.storage, target: first.expected.target!, field: first.nextField},
          second: {file: second.expected.storage, target: second.expected.target!, field: second.nextField}, current,
          write: /** The shared receipt invokes only missing owners; reprepare already saved-pending entries first. */ async write => {
            const entry = entries.find(candidate => candidate.expected.storage === write.file)!;
            await this.index.withForegroundPriority(() => replace(entry));
          },
          afterWrites: /** A retained receipt's retry owns the same foreground publication priority as Save. */ () => this.index.withForegroundPriority(publish),
          failureMessage: () => this.translator("reciprocal.partial"), unavailableMessage: () => this.translator("explain.removeSourceChanged"),
        });
        await receipt.retry();
      }
      return {state: "saved-published", page: this.index.get(primary.declaredTargetPath)!};
    });
  }

  /** Move the selected central relationship through its existing ontology persistence path and localize user-visible validation. */
  async relinkCentralNeighbour(
    center: GraphPage,
    neighbour: GraphPage,
    semanticRole: RelationshipRole,
    selectedField: string,
    existingDirection: LinkDirection | null = null,
    storagePathOverride: string | null = null,
    canEdit: () => boolean = () => true,
  ): Promise<RelationshipWriteResult> {
    return this.index.withForegroundPriority(async () => {
      [center, neighbour] = await this.prepareRelationshipMutation(center.path, neighbour.path, center.file, neighbour.file);
      if (!canEdit()) throw new Error(this.translator("addRelated.endpointChanged"));
      const centerFile = center.file?.extension === "md" ? center.file : null;
      const neighbourFile = neighbour.file?.extension === "md" ? neighbour.file : null;
      if (!centerFile && !neighbourFile) {
        new Notice(this.translator("notice.relationshipNeedsMarkdown"), 2600);
        return { state: "unavailable" };
      }

      const inverseField = this.inverseOntologyField(selectedField, semanticRole);
      const candidates = this.index.relationshipStorageCandidates(center.path, neighbour.path);
      let storagePath: string | null = storagePathOverride && candidates.includes(storagePathOverride)
        ? storagePathOverride
        : (candidates.length > 0 ? candidates[0] : null);
      if (!storagePath) storagePath = centerFile?.path ?? neighbourFile?.path ?? null;

      // Prefer the note that already owns the defining relationship evidence. If both Markdown
      // notes are valid declarers, RelationModal exposes a small "Store relationship in" chooser
      // with this intelligent choice preselected. We update one canonical frontmatter declaration,
      // rather than mirroring a relink. If both notes independently declare frontmatter evidence,
      // changing one owner must retain the other declaration. A single-owner storage move keeps
      // its legacy cleanup; body evidence always remains independently authored.
      const existingEvidence = this.index.evidenceBetween(center.path, neighbour.path);
      const independentOwners = hasIndependentFrontmatterDeclarations(existingEvidence, center.path, neighbour.path);
      const existingFrontmatterOwners = new Set(
        existingEvidence
          .filter((item) => item.sourceKind === "frontmatter-ontology")
          .map((item) => item.declaredByPath),
      );
      const cleanup: Promise<void>[] = [];
      if (!independentOwners && centerFile && storagePath !== centerFile.path && existingFrontmatterOwners.has(centerFile.path)) {
        cleanup.push(this.clearFrontmatterRelationship(centerFile, neighbour));
      }
      if (!independentOwners && neighbourFile && storagePath !== neighbourFile.path && existingFrontmatterOwners.has(neighbourFile.path)) {
        cleanup.push(this.clearFrontmatterRelationship(neighbourFile, center));
      }
      if (cleanup.length) await Promise.all(cleanup);
      if (storagePath === centerFile?.path && centerFile) {
        await this.writeRelationship(centerFile, neighbour, selectedField);
        await this.publishSavedRelationship(center.path, neighbour.path);
      } else if (storagePath === neighbourFile?.path && neighbourFile) {
        await this.writeRelationship(neighbourFile, center, inverseField);
        await this.publishSavedRelationship(center.path, neighbour.path);
      } else if (centerFile) {
        await this.writeRelationship(centerFile, neighbour, selectedField);
        await this.publishSavedRelationship(center.path, neighbour.path);
      } else if (neighbourFile) {
        await this.writeRelationship(neighbourFile, center, inverseField);
        await this.publishSavedRelationship(center.path, neighbour.path);
      }
      return { state: "saved-published", page: this.index.get(neighbour.path) ?? neighbour };
    });
  }

  /** Derive a portable physical filename; an explicit folder uses exact lookups and permits matching basenames elsewhere. */
  validateRelatedNoteName(rawName: string, targetFolder?: string): { stem: string; valid: boolean; error: string | null; existing: TFile | null } {
    const displayName = rawName.trim();
    if (!displayName) return { stem: "", valid: false, error: this.translator("note.validation.type"), existing: null };

    const source = displayName.replace(/\.excalidraw(?:\.md)?$/i, "").replace(/\.md$/i, "").trim();
    let stem = "";
    for (const character of source) {
      const codePoint = character.codePointAt(0) ?? 0;
      stem += codePoint < 0x20 || '<>:"/\\|?*'.includes(character) ? "-" : character;
    }
    stem = stem.replace(/\s+/g, " ").replace(/[. ]+$/g, "").trim();
    if (!stem || stem === "." || stem === "..") stem = "Untitled";
    if (/^(con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\..*)?$/i.test(stem)) stem = `${stem}-note`;

    if (targetFolder !== undefined) {
      const prefix = targetFolder ? `${targetFolder}/` : "";
      const existing = [".md", ".excalidraw.md", ".excalidraw"].map(/** A selected destination needs only exact native lookups, never a vault scan. */ extension =>
        this.app.vault.getFileByPath(`${prefix}${stem}${extension}`)).find(/** Ignore absent alternatives without broadening native identity. */ file => file !== null) ?? null;
      return { stem, valid: true, error: null, existing };
    }
    const normalized = stem.toLocaleLowerCase();
    const existing = this.app.vault.getFiles().find((file) => {
      const lowerName = file.name.toLocaleLowerCase();
      if (file.extension !== "md" && file.extension !== "excalidraw") return false;
      const candidate = lowerName.endsWith(".excalidraw.md")
        ? file.name.slice(0, -".excalidraw.md".length)
        : file.name.replace(/\.(?:md|excalidraw)$/i, "");
      return candidate.toLocaleLowerCase() === normalized;
    }) ?? null;

    return { stem, valid: true, error: null, existing };
  }

  /** Validate a vault-relative destination before folder creation or unresolved-link persistence. */
  validateNoteFolderPath(rawPath: string): { folderPath: string; error: string | null } {
    const path = rawPath.trim().replaceAll("\\", "/").replace(/^\/+|\/+$/g, "");
    const invalid = path.split("/").some(/** Physical paths retain valid Obsidian characters; link representability is a separate commit check. */ part =>
      part === "." || part === ".." || [...part].some(character => (character.codePointAt(0) ?? 0) < 0x20 || '<>:"|?*'.includes(character)));
    if (invalid) return { folderPath: path, error: this.translator("folderPicker.invalid") };
    const folderPath = path ? normalizePath(path) : "";
    const occupant = folderPath ? this.app.vault.getFileByPath(folderPath) : null;
    return { folderPath, error: occupant ? this.translator("folderPicker.fileConflict") : null };
  }

  /** Apply Obsidian's new-note location preference to the captured origin, independently of the active editor. */
  newRelatedNoteFolder(origin: GraphPage, rawName: string, kind: GhostMaterializationKind = "markdown"): string {
    const validation = this.validateRelatedNoteName(rawName, "");
    const proposedName = `${validation.stem || "Untitled"}${kind === "excalidraw" ? ".excalidraw.md" : ".md"}`;
    const parent = this.app.fileManager.getNewFileParent(origin.file?.path ?? origin.path, proposedName);
    return parent.path === "/" ? "" : parent.path;
  }

  isExcalidrawAvailable(): boolean {
    type RuntimePlugin = Plugin & { createDrawing?: (filename: string, foldername?: string) => Promise<TFile | string> };
    type PluginManagerBridge = { plugins?: Record<string, RuntimePlugin> };
    const manager = (this.app as unknown as { plugins?: PluginManagerBridge }).plugins;
    const automate = (window as unknown as { ExcalidrawAutomate?: { create?: unknown; getAPI?: unknown } }).ExcalidrawAutomate;
    return typeof automate?.create === "function" || typeof automate?.getAPI === "function" ||
      typeof manager?.plugins?.["obsidian-excalidraw-plugin"]?.createDrawing === "function";
  }

  /** Capture available public companion templates once when a creation dialog opens. */
  drawingTemplateOptions(): ReturnType<typeof drawingTemplateOptions> {
    return drawingTemplateOptions(this.settings.lastDrawingTemplatePath);
  }

  /** One metadata-only catalogue for every creation shell; path identities retain actual output kinds. */
  creationTemplateOptions(): {files: readonly {path: string; kind: "markdown" | "excalidraw"}[]; selected: string; root: string; validate(path: string, kind: "markdown" | "excalidraw"): void} {
    const drawings = this.drawingTemplateOptions(), drawingPaths = new Set(drawings?.files.map(file => file.path));
    const folder = this.settings.markdownTemplateFolder;
    const captured = [
      ...markdownTemplateFiles(this.app, folder).filter(file => !drawingPaths.has(file.path)).map(file => ({file, kind: "markdown" as const})),
      ...(drawings?.files ?? []).map(file => ({file, kind: "excalidraw" as const})),
    ].map(({file, kind}) => ({file, kind, path: file.path, mtime: file.stat.mtime, size: file.stat.size}));
    return {files: captured.map(({path, kind}) => ({path, kind})), selected: drawings?.selected ?? "", root: "",
      validate: /** Only explicit Save validates captured native template authority; browsing executes nothing. */ (path, kind) => {
        if (!path) return;
        const selected = captured.find(entry => entry.path === path && entry.kind === kind);
        if (!selected || this.unloading || selected.file.path !== path || this.app.vault.getFileByPath(path) !== selected.file
          || selected.file.stat.mtime !== selected.mtime || selected.file.stat.size !== selected.size
          || kind === "markdown" && this.settings.markdownTemplateFolder !== folder) throw new Error(this.translator("template.changed"));
      }};
  }

  /** Share explicit tab memory across creation forms, independently of successful physical creations. */
  creationTypeTabControl(): CreationTypeTabControl {
    return {value: this.settings.newNodeCreationTab,
      onChange: /** Only an explicit supported tab selection writes through the existing serialized settings owner. */ kind => {
        if (kind !== "markdown" && kind !== "excalidraw" && kind !== "placeholder" || this.settings.newNodeCreationTab === kind) return;
        this.settings.newNodeCreationTab = kind;
        void this.saveSettings(false, false);
      }};
  }

  /** Successful physical creation retains its legacy default independently of the last selected tab. */
  async rememberNewNodeDefaultType(kind: "markdown" | "excalidraw"): Promise<void> {
    if (this.settings.newNodeDefaultType === kind) return;
    this.settings.newNodeDefaultType = kind;
    await this.saveSettings(false, false);
  }

  /** Locate the document YAML boundary, borrowing captured lines when a preview already owns the body. */
  private async frontmatterDocumentLineRange(file: TFile, capturedLines?: readonly string[]): Promise<{ start: number; end: number } | null> {
    const lines = capturedLines ?? (await this.app.vault.cachedRead(file)).split(/\r?\n/);
    if (lines[0]?.trim() !== "---") return null;
    for (let line = 1; line < lines.length; line += 1) {
      const trimmed = lines[line].trim();
      if (trimmed === "---" || trimmed === "...") return { start: 0, end: line };
    }
    return null;
  }

  private linkCacheMatchesTarget(rawLink: string, hostPath: string, targetPath: string): boolean {
    const resolved = this.app.metadataCache.getFirstLinkpathDest(rawLink, hostPath);
    return resolved?.path === targetPath || this.normalizedNoteReferenceMatches(rawLink, targetPath);
  }

  /** Resolve actual native link positions before target deletion, excluding the existing YAML range. */
  private async markdownBodyReferenceLines(file: TFile, targetPath: string, capturedLines?: readonly string[]): Promise<number[]> {
    const cache = this.app.metadataCache.getFileCache(file);
    if (!cache) return [];
    const frontmatter = await this.frontmatterDocumentLineRange(file,capturedLines);
    const lines = new Set<number>();
    for (const link of [...(cache.links ?? []), ...(cache.embeds ?? [])]) {
      if (!this.linkCacheMatchesTarget(link.link, file.path, targetPath)) continue;
      const line = link.position.start.line;
      if (frontmatter && line >= frontmatter.start && line <= frontmatter.end) continue;
      lines.add(line);
    }
    return [...lines].sort((a, b) => a - b);
  }

  /** Capture actual body link and inline provenance while the target still resolves; deletion reuses these navigation coordinates. */
  private remainingBodyReferences(file: TFile, target: GraphPage, markdownLinkLines: readonly number[]): RemainingNodeReference[] {
    const references = new Map<number, RemainingNodeReference>();

    // Keep explicit parser provenance for inline ontology declarations rather than relying only on
    // Obsidian's generic link cache. This guarantees that deletion review can navigate to the exact
    // inline relationship occurrence even when the generic cache representation is incomplete.
    for (const evidence of this.index.evidenceBetween(file.path, target.path)) {
      if (evidence.declaredByPath !== file.path || evidence.declaredTargetPath !== target.path) continue;
      if (evidence.sourceKind !== "inline-ontology" || !evidence.line) continue;
      const line = Math.max(0, evidence.line - 1);
      references.set(line, {
        path: file.path,
        line,
        label: evidence.fieldName ? this.translator("explain.fieldAtLine", { field: evidence.fieldName, line: line + 1 }) : this.translator("explain.inlineRelationshipAtLine", { line: line + 1 }),
        sourceKind: evidence.sourceKind,
      });
    }

    // Generic resolved/unresolved link evidence is pair-level and has no source position. Use
    // Obsidian's link cache for the actual Markdown-body occurrences, but do not duplicate a line
    // that is already represented by a more specific inline-ontology declaration above.
    for (const line of markdownLinkLines) {
      if (references.has(line)) continue;
      references.set(line, {
        path: file.path,
        line,
        label: this.translator("explain.linkAtLine", { line: line + 1 }),
        sourceKind: "obsidian-link",
      });
    }

    return [...references.values()].sort((a, b) => a.line - b.line);
  }

  /** Collect known declaring notes from target incidence and displayed exact pairs, without a vault scan. */
  private referencingMarkdownFiles(target: GraphPage): TFile[] {
    const paths = new Set<string>();
    /** Pair-local publications may know a source before the target owns a complete incoming scope. */
    const addSource = (evidence: RelationEvidence): void => {
      if (evidence.declaredTargetPath === target.path && evidence.declaredByPath !== target.path) paths.add(evidence.declaredByPath);
    };
    for (const relation of this.index.evidenceFrom(target.path)) {
      for (const evidence of relation.evidence) addSource(evidence);
    }
    for (const path of target.neighbours.keys()) {
      for (const evidence of this.index.evidenceBetween(path, target.path)) addSource(evidence);
    }
    const files: TFile[] = [];
    for (const path of paths) {
      const file = this.app.vault.getFileByPath(path);
      if (file?.extension === "md") files.push(file);
    }
    return files;
  }

  /** Capture bounded discovered property/body references and exact resolved spellings before trash retires target resolution. */
  async captureDeleteNodePreview(target: GraphPage): Promise<DeleteNodePreview> {
    const hiddenFields = [...new Set(ontologyConfiguration(this.settings).hierarchy.hidden.filter(/** Empty keys cannot form properties. */ field => field.trim()))];
    const ontology = new Set([...this.allOntologyFields(), ...hiddenFields].map(normalizeFieldName));
    const removeOntologyLinksOnDelete = this.settings.removeOntologyLinksOnDelete !== false;
    const preview: DeleteNodePreview = {sources: [], hiddenFields, hiddenField: hiddenFields[0] ?? "", removeOntologyLinksOnDelete};
    const targetPath = target.path, targetFile = target.file;
    let retainedBytes = 2 * hiddenFields.join("").length;
    for (const file of this.referencingMarkdownFiles(target)) {
      const path = file.path, cache = this.app.metadataCache.getFileCache(file), frontmatter = cache?.frontmatter ?? {};
      const source: DeleteSourcePreview = {file, path, properties: [], hiddenPayload: relationshipMetadataPayload(frontmatter,new Set(hiddenFields.map(normalizeFieldName))),bodyText:"",bodyStart:0,bodyReferences:[],targetSpellings:[]};
      retainedBytes += 512 + 2 * (path.length + source.hiddenPayload.length);
      if (retainedBytes + 2 * file.stat.size > SOURCE_DECODE_BUDGET_BYTES) throw new Error(this.translator("delete.cleanup.previewTooLarge"));
      const content = await this.app.vault.cachedRead(file);
      if (retainedBytes + 2 * content.length > SOURCE_DECODE_BUDGET_BYTES) throw new Error(this.translator("delete.cleanup.previewTooLarge"));
      const lines = content.split(/\r?\n/);
      const documentRange = await this.frontmatterDocumentLineRange(file,lines);
      source.bodyStart = documentRange ? documentRange.end + 1 : 0;
      source.bodyText = lines.slice(source.bodyStart).join("\n");
      const spellings = new Set<string>([target.path]);
      retainedBytes += 128 + 2 * target.path.length;
      for (const reference of iterateLinkReferencesFromValue([frontmatter,source.bodyText])) {
        if (reference.external) continue;
        let spelling = reference.rawTarget.trim();
        try {spelling = decodeURIComponent(spelling);} catch { /* Match the existing host resolver's undecodable spelling. */ }
        spelling = spelling.split("#",1)[0];
        const resolved = this.app.metadataCache.getFirstLinkpathDest(spelling,path);
        if (!(targetFile ? resolved === targetFile : !resolved && this.normalizedNoteReferenceMatches(spelling,target.path)) || spellings.has(spelling)) continue;
        retainedBytes += 128 + 2 * spelling.length;
        if (retainedBytes + 4 * content.length > SOURCE_DECODE_BUDGET_BYTES) throw new Error(this.translator("delete.cleanup.previewTooLarge"));
        spellings.add(spelling);
      }
      source.targetSpellings = [...spellings];
      const bodyLines = await this.markdownBodyReferenceLines(file,target.path,lines);
      source.bodyReferences = this.remainingBodyReferences(file,target,bodyLines).map(/** Relative positions survive an otherwise unchanged YAML rewrite. */ reference => ({...reference,line:reference.line-source.bodyStart}));
      retainedBytes += 2 * source.bodyText.length + 256 * source.bodyReferences.length;
      if (retainedBytes + 4 * content.length > SOURCE_DECODE_BUDGET_BYTES) throw new Error(this.translator("delete.cleanup.previewTooLarge"));
      if (this.unloading || file.path !== path || this.app.vault.getFileByPath(path) !== file || this.app.metadataCache.getFileCache(file) !== cache
        || target.path !== targetPath || target.file !== targetFile || targetFile && this.app.vault.getFileByPath(targetPath) !== targetFile) throw new Error(this.translator("addRelated.endpointChanged"));
      for (const field of Object.keys(frontmatter)) {
        if (!this.valueContainsTarget(frontmatter[field],file,target)) continue;
        const payload = relationshipMetadataPayload(frontmatter,new Set([normalizeFieldName(field)]));
        if (4 * file.stat.size + 4 * payload.length > SOURCE_DECODE_BUDGET_BYTES) throw new Error("decode-budget");
        let after: unknown, supported = true;
        try {after = this.removeTargetFromValue(frontmatter[field],file,target);} catch {supported = false;}
        const afterPayload = supported ? relationshipMetadataPayload({[field]:after},new Set([normalizeFieldName(field)])) : "";
        retainedBytes += 256 + 2 * (field.length + payload.length + afterPayload.length);
        if (retainedBytes + 2 * content.length > SOURCE_DECODE_BUDGET_BYTES) throw new Error(this.translator("delete.cleanup.previewTooLarge"));
        const location = await this.frontmatterPropertyLineRange(file,field,lines);
        if (this.unloading || file.path !== path || this.app.vault.getFileByPath(path) !== file
          || this.app.metadataCache.getFileCache(file) !== cache || target.path !== targetPath || target.file !== targetFile
          || targetFile && this.app.vault.getFileByPath(targetPath) !== targetFile) throw new Error(this.translator("addRelated.endpointChanged"));
        source.properties.push({field, ontology: ontology.has(normalizeFieldName(field)), choice: ontology.has(normalizeFieldName(field)) && supported && (!targetFile || removeOntologyLinksOnDelete) ? "remove" : "keep",
          line: location?.start ?? 0,payload,after,supported});
      }
      preview.sources.push(source);
    }
    return preview;
  }

  /** Add configured Hidden evidence; exact deletion coordinates must not collapse distinct opaque IDs. */
  private appendHiddenReference(frontmatter: Record<string,unknown>, storage: TFile, target: GraphPage, field: string, reference: string, exactCoordinates?: readonly string[]): void {
    const wanted = normalizeFieldName(field);
    if (!ontologyConfiguration(this.settings).hierarchy.hidden.some(/** Consent cannot outlive actual Hidden configuration. */ key => normalizeFieldName(key) === wanted)) throw new Error(this.translator("hide.noField"));
    const keys = Object.keys(frontmatter).filter(/** Preserve physical YAML spelling and reject ambiguity. */ key => normalizeFieldName(key) === wanted);
    if (keys.length > 1) throw new Error(this.translator("explain.removeSourceChanged"));
    const key = keys[0] ?? field, value = frontmatter[key];
    let additions = [reference];
    if (exactCoordinates === undefined) {
      if (this.valueContainsTarget(value,storage,target)) return;
    } else {
      // A single streamed membership set and array assignment keep dense spelling scopes linear.
      const declared = new Set(iterateResolvedLinksFromValue(this.app,value,storage));
      additions = exactCoordinates.filter(/** Only this exact declared endpoint makes an entry redundant. */ path => !declared.has(path)).map(/** These coordinates were validated before the native callback changes any field. */ path => `[[${path}]]`);
      if (!additions.length) return;
    }
    Object.defineProperty(frontmatter,key,{value:value === undefined || value === null || value === "" ? additions : Array.isArray(value) ? [...(value as unknown[]),...additions] : [value,...additions],enumerable:true,writable:true,configurable:true});
  }

  /** Bound Hidden to approved lexical endpoints and exact own-source unresolved keys, never basename guesses. */
  private deletionHiddenCoordinates(source: DeleteSourcePreview, target: GraphPage): string[] {
    const coordinates = new Set(source.targetSpellings), approved = new Set<string>();
    let bytes = 0;
    for (const spelling of coordinates) {
      approved.add(normalizePath(spelling.split("#",1)[0].trim()).replace(/\.md$/i,""));
      bytes += 128 + 4 * spelling.length;
      if (bytes > SOURCE_DECODE_BUDGET_BYTES) throw new Error(this.translator("delete.cleanup.previewTooLarge"));
    }
    const unresolved = this.app.metadataCache.unresolvedLinks?.[source.path];
    for (const key in unresolved) {
      if (!Object.prototype.hasOwnProperty.call(unresolved,key)) continue;
      bytes += 128 + 4 * key.length;
      if (bytes > SOURCE_DECODE_BUDGET_BYTES) throw new Error(this.translator("delete.cleanup.previewTooLarge"));
      if (!(unresolved[key] > 0) || !approved.has(normalizePath(key.split("#",1)[0].trim()).replace(/\.md$/i,""))) continue;
      coordinates.add(key);
    }
    for (const coordinate of coordinates) {
      // A formerly resolved short spelling may now refer to another file. Declaring it Hidden
      // would change that unrelated relationship; refuse the source rather than adopt it.
      if (this.app.metadataCache.getFirstLinkpathDest(coordinate,source.path)
        || extractLinksFromValue(this.app,`[[${coordinate}]]`,source.file).join("\u0000") !== coordinate) throw new Error(this.translator("explain.removeSourceChanged"));
    }
    if (!coordinates.has(target.path)) throw new Error(this.translator("explain.removeSourceChanged"));
    return [...coordinates];
  }

  /** Apply only confirmed properties and publish successful sources; prior commits survive later failures. */
  private async removePropertyReferencesToNode(target: GraphPage, preview: DeleteNodePreview, currentTarget: () => boolean): Promise<{
    hosts: string[];
    remaining: RemainingNodeReference[];
    issues: string[];
  }> {
    const remaining: RemainingNodeReference[] = [], issues: string[] = [];
    const hiddenFields = new Set(preview.hiddenFields.map(normalizeFieldName));
    for (const source of preview.sources) {
      const {file,path} = source;
      /** Every awaited read/write retains exact source identity and the absent approved target. */
      const current = (): boolean => !this.unloading && currentTarget() && file.path === path && this.app.vault.getFileByPath(path) === file;
      if (!current()) {issues.push(this.translator("delete.cleanup.sourceFailed",{path}));continue;}
      const selected = source.properties.filter(/** Keep grants no persistence capability. */ property => property.choice !== "keep");
      try {
        if (selected.length) {
          if (!(await this.index.prepareRelationshipPair(path,target.path)) || !current()) throw new Error(this.translator("explain.removeSourceChanged"));
          const hides = selected.some(/** Hidden adds evidence while preserving the selected original property. */ property => property.choice === "hide");
          const hiddenMtime = file.stat.mtime;
          if (hides) {
            // Approval may include short body/inline spellings. Preserve their source identity
            // through FileManager's later awaited read instead of hiding newly edited links.
            if (4 * file.stat.size + 2 * source.bodyText.length > SOURCE_DECODE_BUDGET_BYTES) throw new Error(this.translator("delete.cleanup.previewTooLarge"));
            const content = await this.app.vault.cachedRead(file), lines = content.split(/\r?\n/);
            const range = await this.frontmatterDocumentLineRange(file,lines);
            if (!current() || file.stat.mtime !== hiddenMtime || 4 * content.length + 2 * source.bodyText.length > SOURCE_DECODE_BUDGET_BYTES
              || lines.slice(range ? range.end + 1 : 0).join("\n") !== source.bodyText) throw new Error(this.translator("explain.removeSourceChanged"));
          }
          const fields = new Set(selected.map(/** Observe the approved physical field coordinates only. */ property => normalizeFieldName(property.field)));
          if (hides) for (const field of hiddenFields) fields.add(field);
          this.pruneManagedMetadataWrites();this.managedMetadataWrites.set(path,Date.now()+15000);
          await this.mutateRelationshipMetadata(file,fields,/** Native reread reauthorizes approval before assigning private transformations. */ frontmatter => {
            if (!current()) throw new Error(this.translator("explain.removeSourceChanged"));
            for (const property of selected) if (relationshipMetadataPayload(frontmatter,new Set([normalizeFieldName(property.field)])) !== property.payload
              || !Object.prototype.hasOwnProperty.call(frontmatter,property.field)) throw new Error(this.translator("explain.removeSourceChanged"));
            if (hides && relationshipMetadataPayload(frontmatter,hiddenFields) !== source.hiddenPayload) throw new Error(this.translator("explain.removeSourceChanged"));
            if (hides && file.stat.mtime !== hiddenMtime) throw new Error(this.translator("explain.removeSourceChanged"));
            const hiddenCoordinates = hides ? this.deletionHiddenCoordinates(source,target) : [];
            for (const property of selected) {
              if (property.choice !== "remove") continue;
              if (!property.supported) throw new Error(this.translator("explain.removeUnsupported"));
              if (property.after === undefined) delete frontmatter[property.field];else frontmatter[property.field]=property.after;
            }
            if (hides) this.appendHiddenReference(frontmatter,file,target,preview.hiddenField,`[[${target.path}]]`,hiddenCoordinates);
          },target.path,current);
          if (!current()) throw new SavedRelationshipPendingError(this.translator("relation.savedUpdatePending"));
          const patched = await this.index.patchMarkdownPaths([path],{isCurrent:current});
          if (patched.outcome !== "patched" || !current()) throw new SavedRelationshipPendingError(this.translator("relation.savedUpdatePending"));
        }
      } catch(error) {
        issues.push(this.translator(error instanceof SavedRelationshipPendingError ? "delete.cleanup.sourcePending" : "delete.cleanup.sourceFailed",{path}));
      }
      if (!current()) continue;
      try {
      const frontmatter = this.app.metadataCache.getFileCache(file)?.frontmatter ?? {};
      for (const property of source.properties) {
        if (!Object.prototype.hasOwnProperty.call(frontmatter,property.field)) continue;
        const unchanged = relationshipMetadataPayload(frontmatter,new Set([normalizeFieldName(property.field)])) === property.payload;
        if (!unchanged && !this.valueContainsTarget(frontmatter[property.field],file,target)) continue;
        const location = await this.frontmatterPropertyLineRange(file,property.field);
        if (!current()) throw new Error("source-retired");
        remaining.push({path,line:location?.start ?? property.line,label:property.field,fieldName:property.field,sourceKind:"frontmatter-ontology"});
      }
      if (source.bodyReferences.length) {
        if (4 * file.stat.size + 2 * source.bodyText.length > SOURCE_DECODE_BUDGET_BYTES) throw new Error("decode-budget");
        const content = await this.app.vault.cachedRead(file), lines = content.split(/\r?\n/);
        if (4 * content.length + 2 * source.bodyText.length > SOURCE_DECODE_BUDGET_BYTES) throw new Error("decode-budget");
        const documentRange = await this.frontmatterDocumentLineRange(file,lines);
        const bodyStart = documentRange ? documentRange.end + 1 : 0;
        if (!current()) throw new Error("source-retired");
        if (lines.slice(bodyStart).join("\n") !== source.bodyText) {
          issues.push(this.translator("delete.cleanup.bodyChanged",{path}));
          remaining.push({path,line:0,label:this.translator("delete.cleanup.reviewSource"),sourceKind:"obsidian-link"});
        } else remaining.push(...source.bodyReferences.map(/** Retain canonical pre-trash target attribution with current unchanged-body line coordinates. */ reference => ({...reference,line:Math.max(0,bodyStart+reference.line)})));
      }
      } catch {
        issues.push(this.translator("delete.cleanup.inspectFailed",{path}));
        remaining.push({path,line:0,label:this.translator("delete.cleanup.reviewSource"),sourceKind:"obsidian-link"});
      }
    }
    return {hosts:preview.sources.map(/** Retain displayed source coordinates instead of adopting a later rename. */ source=>source.path),remaining,issues};
  }

  /** Suggest only names absent from the native cached registry, configured roles and discovered inline/document fields. */
  private suggestHiddenOntologyField(): string | null {
    const reserved = [
      ...Object.values(ontologyConfiguration(this.settings).hierarchy).flatMap(/** Optional legacy role lists contribute names only when present. */ fields => fields ?? []),
      ...this.index.discoveredFields().map(/** Discovery supplies cached inline fields without reading sources. */ field => field.name),
      this.settings.noteTypeField, this.settings.primaryTagField, this.settings.thumbnailProperty, this.settings.nodeImageProperty,
      ...this.settings.nameFields.split(",").map(/** Title-property configuration is CSV; reserve full property names rather than individual characters. */ name => name.trim()).filter(Boolean),
    ];
    return suggestHiddenProperty(this.app, reserved);
  }

  /** Configure one explicitly approved unused Hidden field on the existing disk queue before publishing its semantic policy. */
  private async createHiddenOntologyField(field: string, isCurrent: () => boolean): Promise<boolean> {
    let persisted = false, configured = false, changed = false;
    try {
      await this.enqueueSettingsWrite(/** Recheck collisions and current consent when this configuration owns persistence. */ async () => {
        if (this.unloading || !isCurrent()) return;
        if (ontologyConfiguration(this.settings).hierarchy.hidden.some(/** Concurrent explicit setup can supply the needed capability without another assignment. */ name => name.trim())) {
          configured = true;
          return;
        }
        if (this.suggestHiddenOntologyField() !== field) { changed = true; return; }
        const source = this.settingsForWrite();
        const hierarchyBefore = JSON.stringify(source.hierarchy);
        const next = { ...source, hierarchy: { ...source.hierarchy, hidden: [...source.hierarchy.hidden, field] } };
        await this.writeSettingsSnapshot(this.settingsSnapshotForPersistence(source.actionPreferencesFuture ?? source.actionPreferences, next));
        persisted = true;
        // A settings edit/import that occurred during storage owns its newer hierarchy. Never
        // restore the captured hierarchy over it or turn an already-used field into Hidden.
        if (JSON.stringify(this.settings.hierarchy) !== hierarchyBefore || this.suggestHiddenOntologyField() !== field) {
          throw new Error("Hidden field configuration changed after persistence");
        }
        this.settings.hierarchy = {...this.settings.hierarchy, hidden: next.hierarchy.hidden};
        const policy = captureSettingsPolicy(this.settings);
        this.savedSettingsPolicy = { values: { ...(this.savedSettingsPolicy ?? policy).values,
          "hierarchy.hidden": policy.values["hierarchy.hidden"] } };
        this.index.invalidateSemanticPolicy();
        configured = true;
      });
      if (changed) new Notice(this.translator("hide.setup.changed"));
      if (!configured || this.unloading || !isCurrent()) return false;
      if (persisted) {
        await this.index.refreshPresentationSettings();
        await this.index.refreshSemanticSettings();
      }
      return isCurrent();
    } catch (error) {
      console.error(persisted ? "K-Plex saved Hidden configuration refresh failed" : "K-Plex Hidden configuration failed", error);
      if (!this.unloading) new Notice(this.translator(persisted ? "hide.setup.savedPending" : "hide.setup.failed"));
      return false;
    }
  }

  /** Confirm directional Hidden scope once. Missing vocabulary stays a local draft until the final Save; cancellation never configures a field or edits a note. */
  async hideRelationship(sourcePath: string, targetPath: string, beforeMutation?: () => boolean,
    ownConfirmation?: (modal: { close(): void } | null) => void): Promise<ActionOutcome> {
    const source = this.index.get(sourcePath), target = this.index.get(targetPath);
    const fields = [...new Set(ontologyConfiguration(this.settings).hierarchy.hidden.filter(/** Blank configured keys are not writable choices. */ field => field.trim()))];
    if (!source || !target || source.isFolder || source.isTag || target.isFolder || target.isTag
      || source.file?.extension !== "md" && target.file?.extension !== "md") {
      return {status:"unavailable",reasonKey:"actions.target-unavailable"};
    }
    const stagedField = fields.length ? null : this.suggestHiddenOntologyField();
    if (!fields.length) {
      if (!stagedField) {
        new Notice(this.translator("hide.setup.manualRequired"));
        return {status: "unavailable", reasonKey: "actions.target-unavailable"};
      }
      fields.push(stagedField);
    }
    const affected = [actionNodeRef(source),actionNodeRef(target)];
    const normalized = new Set(fields.map(normalizeFieldName));
    const choices = [source,target].filter(/** Only physical Markdown endpoints own editable YAML. */ page => page.file?.extension === "md").map(
      /** Capture both orientations and the affected payload before consent, without reading unrelated properties. */ page => ({
        page,file:page.file!,path:page.path,other:page === source ? target : source,
        canonical:this.index.pages.get(page.path),otherCanonical:this.index.pages.get((page === source ? target : source).path),
        ref:actionNodeRef(page),otherRef:actionNodeRef(page === source ? target : source),
        otherPath:(page === source ? target : source).path,otherFile:(page === source ? target : source).file,
        payload:relationshipMetadataPayload(this.app.metadataCache.getFileCache(page.file!)?.frontmatter ?? {},normalized),
      }));
    if (!choices.length) return {status:"unavailable",reasonKey:"actions.target-unavailable"};
    const selection = await new Promise<{sourcePath:string;field:string}|null>(/** Native closure and plugin teardown both retire pending consent. */ resolve => {
      const modal = new HideRelationshipModal(this.app,choices.map(/** Picker exposes only captured writable endpoints. */ choice => choice.path),fields,[source.path,target.path],resolve,{createHiddenField: stagedField !== null});
      const cancel = (): void => modal.close();
      /** Invoke the original class callback with this modal as its receiver. */
      const close = (): void => { HideRelationshipModal.prototype.onClose.call(modal); };
      modal.onClose = /** Dispose the exact pending dialog independently of native source work. */ (): void => {close();this.relationshipWriteCancels.delete(cancel);ownConfirmation?.(null);};
      this.relationshipWriteCancels.add(cancel);ownConfirmation?.(modal);
      if (this.unloading || beforeMutation?.() === false) {modal.close();return;}
      modal.open();
    });
    if (!selection) return {status:"cancelled"};
    const choice = choices.find(/** A returned choice cannot introduce another source identity. */ item => item.path === selection.sourcePath);
    if (!choice || !fields.includes(selection.field)) return {status:"unavailable",reasonKey:"actions.target-unavailable"};
    let fieldConfigured = stagedField === null;
    /** Configuring this approved draft may republish graph facades; native endpoints and the selected payload remain the consent boundary. */
    const nativeCurrent = (): boolean => !this.unloading && beforeMutation?.() !== false && choice.file.path === choice.path
      && Boolean(resolveActionPage(this.index,choice.ref)) && Boolean(resolveActionPage(this.index,choice.otherRef))
      && this.app.vault.getFileByPath(choice.path) === choice.file
      && choice.other.path === choice.otherPath && this.app.vault.getFileByPath(choice.otherPath) === choice.otherFile;
    /** Confirmation fences canonical/native incarnations while pair publication may refresh read facades. */
    const current = (): boolean => nativeCurrent()
      && this.index.pages.get(choice.path) === choice.canonical && choice.canonical?.file === choice.file
      && this.index.pages.get(choice.otherPath) === choice.otherCanonical && choice.otherCanonical?.file === choice.otherFile
      && (!fieldConfigured || ontologyConfiguration(this.settings).hierarchy.hidden.includes(selection.field));
    if (stagedField !== null) {
      if (!current() || !(await this.createHiddenOntologyField(stagedField, nativeCurrent))) return {status: "unavailable", reasonKey: "actions.target-unavailable"};
      fieldConfigured = true;
      // This operation's own vocabulary publication may replace canonical pages. Rebind only
      // those facades after rechecking the original native endpoints; consent never adopts files.
      if (!nativeCurrent()) return {status: "unavailable", reasonKey: "actions.target-unavailable"};
      choice.canonical = this.index.pages.get(choice.path);
      choice.otherCanonical = this.index.pages.get(choice.otherPath);
    }
    try {
      const saved = await this.index.withForegroundPriority(/** Own only pair preparation and the native write; P2 publication must not wait on this P0 lease. */ async () => {
        if (!current() || !(await this.index.prepareRelationshipPair(choice.path,choice.other.path)) || !current()) return false;
        this.pruneManagedMetadataWrites();this.managedMetadataWrites.set(choice.path,Date.now()+15000);
        await this.mutateRelationshipMetadata(choice.file,normalized,/** Native FileManager reread validates the exact approved Hidden payload. */ frontmatter => {
          if (!current() || relationshipMetadataPayload(frontmatter,normalized) !== choice.payload) throw new Error(this.translator("explain.removeSourceChanged"));
          this.appendHiddenReference(frontmatter,choice.file,choice.other,selection.field,choice.other.url ?? `[[${choice.other.path}]]`);
        },choice.other.path,current);
        return true;
      });
      if (!saved) return {status:"unavailable",reasonKey:"actions.target-unavailable"};
      if (!current()) throw new SavedRelationshipPendingError(this.translator("relation.savedUpdatePending"));
      const patched = await this.index.patchMarkdownPaths([choice.path],{isCurrent:current});
      if (patched.outcome !== "patched" || !current()) throw new SavedRelationshipPendingError(this.translator("relation.savedUpdatePending"));
      await this.publishSavedRelationship(choice.path,choice.other.path);
      return {status:"committed",affected};
    } catch(error) {
      if (error instanceof SavedRelationshipPendingError) {
        if (!error.noticeReported) new Notice(error.message);
        return {status:"saved-pending",affected,reasonKey:"actions.savedPending"};
      }
      new Notice(this.translator("delete.cleanup.sourceFailed",{path:choice.path}));
      return {status:"failed",reasonKey:"actions.target-unavailable"};
    }
  }

  /** File-trash preferences never authorize fresh changes to arbitrary properties. */
  private async confirmDeleteNode(page: GraphPage, preview?: DeleteNodePreview, hostLeaf?: WorkspaceLeaf): Promise<boolean> {
    const hasFile = Boolean(page.file);
    const firstUse = !this.settings.deletePromptInitialized;
    if (!firstUse && (!hasFile || !this.settings.confirmFileDelete) && !preview?.sources.some(/** Only arbitrary-property choices need consent beyond the legacy physical-trash preference. */ source => source.properties.some(property => !property.ontology))) return true;

    return new Promise<boolean>(/** Preference persistence failure rejects consent instead of authorizing trash. */ (resolve, reject) => {
      const modal = new DeleteNodeConfirmationModal(this.app, {
        nodeName: page.name,
        hasFile,
        firstUse,
        confirmFileDelete: this.settings.confirmFileDelete,
        preview,
        onOpenCleanupSettings: /** Settings navigation cancels the old consent; a new deletion must capture the updated policy. */ () => this.openDeleteCleanupSettings(),
        onOpenLocation: /** Inspect the source through its originating native destination. */ reference => this.openRelationshipEvidenceLocation(reference,hostLeaf),
        onConfirm: /** Only successful preference persistence approves the captured cleanup scope. */ async (confirmFileDelete) => {
          try {
            const preferenceChanged = this.settings.confirmFileDelete !== confirmFileDelete;
            if (firstUse || preferenceChanged) {
              this.settings.deletePromptInitialized = true;
              this.settings.confirmFileDelete = confirmFileDelete;
              await this.saveSettings(false, false);
            }
            resolve(true);
          } catch (error) {reject(error instanceof Error ? error : new Error(String(error)));}
        },
        onCancel: /** Native dismissal or plugin unload cancels the pending property scope. */ () => resolve(false),
      });
      const cancel = (): void => modal.close();
      /** Invoke the original class callback with this modal as its receiver. */
      const close = (): void => { DeleteNodeConfirmationModal.prototype.onClose.call(modal); };
      modal.onClose = /** Retire the exact plugin-owned pending consent before asynchronous continuation. */ (): void => {close();this.relationshipWriteCancels.delete(cancel);};
      this.relationshipWriteCancels.add(cancel);
      if (this.unloading) {modal.close();return;}
      modal.open();
    });
  }

  /** A completed folder operation can restore its own confirmation preference on settings failure. */
  private async skipFolderConfirmation(key: "confirmFolderDelete" | "confirmCanvasFolderMove"): Promise<void> {
    if (this.unloading || this.settings[key] === false) return;
    this.settings[key] = false;
    try {await this.saveSettings(false, false);}
    catch {
      if (this.settings[key] === false) this.settings[key] = true;
      if (!this.unloading) new Notice(this.translator("settings.confirmationPreferenceFailed"));
    }
  }

  /** Trash one captured physical folder. Native delete events own graph and saved-path cleanup. */
  private async trashCanvasFolder(page: GraphPage, hostLeaf?: WorkspaceLeaf): Promise<ActionOutcome> {
    const folder = graphFolder(this.app, page);
    if (!folder || !folder.parent || folder === this.app.vault.getRoot() || page.transient)
      return {status: "unavailable", reasonKey: "actions.target-unavailable"};
    if (this.folderTrashInFlight.has(folder)) return {status: "cancelled"};
    const path = folder.path, hostView = hostLeaf?.view, document = hostView?.containerEl.ownerDocument;
    const canEdit = this.captureCanvasEdit(hostLeaf);
    const current = (): boolean => !this.unloading && canEdit() && folder.path === path && page.path === `folder:${path}`
      && this.app.vault.getFolderByPath(path) === folder
      && (!hostLeaf || hostLeaf.view === hostView && hostView.containerEl.isConnected && hostView.containerEl.ownerDocument === document);
    this.folderTrashInFlight.add(folder);
    try {
      let skip = false;
      if (this.settings.confirmFolderDelete !== false) {
        const choice = await new Promise<boolean | null>(resolve => {
          const dialog = new DeleteFolderConfirmationModal(this.app, this.translator, folder.name, value => {
            this.actionDialogs.delete(dialog);
            resolve(value);
          });
          const surface = [...this.actionSurfaceHosts].find(([, registration]) => registration.leaf === hostLeaf);
          this.actionDialogs.set(dialog, surface ? {surfaceId: surface[0], generation: surface[1].generation} : {});
          if (current()) dialog.open();
          else dialog.onClose();
        });
        if (choice === null) return {status: "cancelled"};
        skip = choice;
      }
      if (!current()) {new Notice(this.translator("addRelated.endpointChanged"));return {status: "cancelled"};}
      await this.app.fileManager.trashFile(folder);
      if (skip && this.app.vault.getFolderByPath(path) !== folder) await this.skipFolderConfirmation("confirmFolderDelete");
      return {status: "completed"};
    } catch (error) {
      if (!this.unloading) new Notice(this.translator("delete.folderFailed", {error: error instanceof Error ? error.message : String(error)}));
      return {status: "failed", reasonKey: "actions.target-unavailable"};
    } finally {this.folderTrashInFlight.delete(folder);}
  }

  private deletionFallbackPath(deletedPath: string): string | null {
    for (let index = this.settings.navigationHistory.length - 1; index >= 0; index -= 1) {
      const path = savedNodePath(this.settings.navigationHistory[index]);
      if (path !== undefined && path !== deletedPath && this.index.get(path)) return path;
    }
    return this.index.get("folder:/")?.path ?? null;
  }

  /** Remove fixed saved paths for one endpoint or its folder subtree, retaining symbolic pins. */
  private removeSavedNavigationPaths(path: string, folder = false): boolean {
    const endpoint = folder ? `folder:${path}` : path;
    const matches = (candidate: string): boolean => candidate === endpoint || folder
      && (candidate.startsWith(`${path}/`) || candidate.startsWith(`${endpoint}/`));
    const history = this.settings.navigationHistory.filter(candidate => !matches(typeof candidate === "string" ? candidate : candidate.path));
    const pins = this.settings.pinnedNodes.filter(candidate => {
      const path = isSavedCanvasDestination(candidate) ? candidate.path : savedNodePath(candidate);
      return path === undefined || !matches(path);
    });
    const historyChanged = history.length !== this.settings.navigationHistory.length;
    const pinsChanged = pins.length !== this.settings.pinnedNodes.length;
    if (historyChanged) this.settings.navigationHistory = history;
    if (pinsChanged) this.settings.pinnedNodes = pins;
    return historyChanged || pinsChanged;
  }

  /** Report surviving sources after deletion without granting permission to edit them. */
  private showRemainingReferenceReport(nodeName: string, references: readonly RemainingNodeReference[],
    issues: readonly string[], hostLeaf?: WorkspaceLeaf): void {
    if (this.unloading) return;
    if (this.settings.showRemainingReferencesOnDelete === false) {
      if (issues.length) new Notice(issues[0]);
      return;
    }
    new RemainingNodeReferencesModal(this.app, nodeName, references,
      reference => this.openRelationshipEvidenceLocation({ path: reference.path, line: reference.line }, hostLeaf),
      issues, async showAgain => {
        const previous = this.settings.showRemainingReferencesOnDelete;
        this.settings.showRemainingReferencesOnDelete = showAgain;
        try {
          await this.saveSettings(false, false);
          return true;
        } catch (error) {
          if (this.settings.showRemainingReferencesOnDelete === showAgain) this.settings.showRemainingReferencesOnDelete = previous;
          console.error("K-Plex could not save the Remaining references preference", error);
          if (!this.unloading) new Notice(this.translator("references.savePreferenceFailed"));
          return false;
        }
      }).open();
  }

  /** Confirm finite property scope before trash; navigation and earlier successful source commits survive later failures. */
  async deleteNode(page: GraphPage, hostLeaf?: WorkspaceLeaf, wasCenter = false): Promise<ActionOutcome> {
    const canEdit = this.captureCanvasEdit(hostLeaf);
    if (!canEdit()) return {status: "unavailable", reasonKey: "vaultPolicy.writeBlocked"};
    const hostView = hostLeaf?.view;
    const target = this.index.get(page.path);
    if (target?.isFolder && page.isFolder) return this.trashCanvasFolder(target, hostLeaf);
    if (!target || target.isFolder || target.isTag || target.url || (target.file && target.file.extension !== "md")) return { status: "unavailable", reasonKey: "actions.target-unavailable" };
    const capturedFile = target.file;
    const captured = actionNodeRef(target);
    const canonicalTarget = this.index.pages.get(target.path);
    /** Read facades may refresh during preview; only a changed canonical/native endpoint retires consent. */
    const currentBeforeTrash = (): boolean => {
      const current = resolveActionPage(this.index, captured);
      return !this.unloading && canEdit() && current?.path === captured.path && current.file === capturedFile
        && target.path === captured.path && target.file === capturedFile
        && (!canonicalTarget || this.index.pages.get(captured.path) === canonicalTarget)
        && this.app.vault.getFileByPath(captured.path) === capturedFile;
    };
    let preview: DeleteNodePreview;
    try {
      preview = await this.captureDeleteNodePreview(target);
    } catch {
      if (!this.unloading && !capturedFile && currentBeforeTrash()) {
        const references = this.referencingMarkdownFiles(target).map(/** Source coordinates remain useful when a bounded preview cannot read the note body. */ file => ({path:file.path,line:0,label:this.translator("delete.cleanup.reviewSource"),sourceKind:"obsidian-link" as const}));
        this.showRemainingReferenceReport(target.name, references,
          [this.translator("delete.cleanup.inspectFailed",{path:target.path})], hostLeaf);
      } else if (!this.unloading) {
        new Notice(this.translator("delete.cleanup.inspectFailed",{path:target.path}));
      }
      return {status:"unavailable",reasonKey:"actions.target-unavailable"};
    }
    if (!currentBeforeTrash()) {
      new Notice(this.translator("addRelated.endpointChanged"));
      return {status:"unavailable",reasonKey:"actions.target-unavailable"};
    }
    if (!(await this.confirmDeleteNode(target,preview,hostLeaf))) return { status: "cancelled" };
    // Another settings window cannot silently change the automatic cleanup policy after its
    // scope was captured. Reopening deletion prepares fresh defaults before granting trash/write consent.
    if (capturedFile && preview.removeOntologyLinksOnDelete !== (this.settings.removeOntologyLinksOnDelete !== false)) {
      new Notice(this.translator("delete.cleanup.settingsChanged"));
      return { status: "cancelled" };
    }
    if (!currentBeforeTrash()) {
      new Notice(this.translator("addRelated.endpointChanged"));
      return { status: "unavailable", reasonKey: "actions.target-unavailable" };
    }

    const path = target.path;
    if (target.file) {
      const file = target.file;
      await this.app.fileManager.trashFile(file);
      // Vault.delete normally dematerializes synchronously. Keep this idempotent fallback so the
      // workflow is correct even if an Obsidian version delivers the event on a later turn.
      if (this.app.vault.getFileByPath(path) === null && canonicalTarget && this.index.pages.get(path) === canonicalTarget
        && (canonicalTarget.file === file || canonicalTarget.file === null)) this.index.dematerializeFile(path);
    }

    // Navigation is part of the delete command, not a side effect of the later metadata cleanup.
    // Remove the deleted path immediately and move a deleted center to the newest still-valid
    // history entry (walking farther back when necessary), or to the vault root when history is
    // exhausted. This happens before relationship-reference cleanup/index reconciliation.
    if (!capturedFile || !this.app.vault.getFileByPath(path)) this.removeSavedNavigationPaths(path);
    if (wasCenter && (!hostLeaf || hostLeaf.view === hostView && this.documentSession(hostLeaf)?.centerPath === path)) {
      const fallback = this.deletionFallbackPath(path);
      if (fallback) {
        this.settings.lastActivePath = fallback;
        this.notifyNavigation(fallback, hostLeaf);
      }
    }
    await this.saveSettings(false, false);

    const ghost = this.index.get(path);
    if (!ghost) return { status: "committed", affected: [captured] };
    if (ghost.file) {
      new Notice(this.translator("addRelated.endpointChanged"));
      return { status: "committed", affected: [captured] };
    }
    /** Pair publication may replace read facades, but cleanup cannot adopt another canonical/native endpoint. */
    const currentTarget = (): boolean => (!canonicalTarget || this.index.pages.get(path) === canonicalTarget)
      && (!canonicalTarget || canonicalTarget.file === null) && this.index.get(path)?.file === null && this.app.vault.getFileByPath(path) === null;
    const { remaining, issues } = await this.removePropertyReferencesToNode(ghost,preview,currentTarget);

    if (!remaining.length && !issues.length) {
      const removed = await this.index.removeVirtualPageIfUnreferencedFromSources(path);
      const retained = this.index.get(path);
      if (removed || !retained) return { status: "committed", affected: [captured] };
      if (retained.file) {
        new Notice(this.translator("addRelated.endpointChanged"));
        return { status: "committed", affected: [captured] };
      }
      // Current source authority can retain a placeholder that the initial partial preview did
      // not explain. Reinspect without granting new cleanup consent; all new sources are manual.
      try {
        const latest = await this.captureDeleteNodePreview(retained);
        for (const source of latest.sources) {
          remaining.push(...source.bodyReferences.map(/** Restore native document positions from the captured body-relative preview. */ reference => ({...reference,line:Math.max(0,source.bodyStart+reference.line)})));
          remaining.push(...source.properties.map(/** Newly discovered properties were never approved for automatic removal. */ property => ({path:source.path,line:property.line,label:property.field,fieldName:property.field,sourceKind:"frontmatter-ontology" as const})));
        }
      } catch {
        issues.push(this.translator("delete.cleanup.inspectFailed",{path}));
        remaining.push(...this.referencingMarkdownFiles(retained).map(/** Unreadable sources still offer manual native navigation without guessed line positions. */ file => ({path:file.path,line:0,label:this.translator("delete.cleanup.reviewSource"),sourceKind:"obsidian-link" as const})));
      }
      if (!remaining.length && !issues.length) issues.push(this.translator("delete.cleanup.inspectFailed",{path}));
    }

    this.showRemainingReferenceReport(ghost.name, remaining, issues, hostLeaf);
    return { status: "committed", affected: [captured] };
  }

  /** Locate one physical YAML property with the existing grammar, sharing a captured body across finite preview fields. */
  private async frontmatterPropertyLineRange(file: TFile, fieldName: string, capturedLines?: readonly string[]): Promise<{ start: number; end: number } | null> {
    const lines = capturedLines ?? (await this.app.vault.cachedRead(file)).split(/\r?\n/);
    if (lines[0]?.trim() !== "---") return null;

    const wanted = normalizeFieldName(fieldName);
    const keyPattern = /^(\s*)(?:"([^"]+)"|'([^']+)'|([^:#][^:]*?))\s*:/;
    for (let line = 1; line < lines.length; line += 1) {
      const text = lines[line];
      const trimmed = text.trim();
      if (trimmed === "---" || trimmed === "...") break;
      const match = text.match(keyPattern);
      if (!match) continue;
      const key = (match[2] ?? match[3] ?? match[4] ?? "").trim();
      if (!key || normalizeFieldName(key) !== wanted) continue;

      const indentation = match[1].length;
      let end = line;
      for (let nextLine = line + 1; nextLine < lines.length; nextLine += 1) {
        const nextText = lines[nextLine];
        const nextTrimmed = nextText.trim();
        if (nextTrimmed === "---" || nextTrimmed === "...") break;
        const nextKey = nextText.match(keyPattern);
        if (nextKey && nextKey[1].length <= indentation) break;
        end = nextLine;
      }
      return { start: line, end };
    }
    return null;
  }

  private async frontmatterPropertyContainsTarget(
    file: TFile,
    propertyRange: { start: number; end: number },
    targetPath: string,
  ): Promise<boolean> {
    const content = await this.app.vault.cachedRead(file);
    const lines = content.split(/\r?\n/);
    const propertyText = lines.slice(propertyRange.start, propertyRange.end + 1).join("\n");
    return extractLinksFromValue(this.app, propertyText, file).some((path) => path === targetPath);
  }

  /** Recheck canonical exact pair evidence before offering destructive provenance-specific unlink. */
  async directFrontmatterUnlinkCandidate(evidenceItems: readonly RelationEvidence[]): Promise<RelationEvidence | null> {
    const first = evidenceItems[0];
    if (!first) return null;
    const sourceIdentity = this.app.vault.getFileByPath(first.sourcePath);
    const targetIdentity = this.app.vault.getFileByPath(first.targetPath);
    const storageIdentity = this.app.vault.getFileByPath(first.declaredByPath);
    /** Delayed provenance reads cannot authorize a replacement at the same physical path. */
    const current = (): boolean => this.app.vault.getFileByPath(first.sourcePath) === sourceIdentity
      && this.app.vault.getFileByPath(first.targetPath) === targetIdentity
      && this.app.vault.getFileByPath(first.declaredByPath) === storageIdentity;
    if (!(await this.index.prepareRelationshipPair(first.sourcePath, first.targetPath)) || !current()) return null;
    evidenceItems = this.index.evidenceBetween(first.sourcePath, first.targetPath);
    const frontmatter = evidenceItems.filter((item) => item.sourceKind === "frontmatter-ontology");
    if (frontmatter.length !== 1) return null;
    const candidate = frontmatter[0];
    if (!candidate.fieldName) return null;

    const storage = this.app.vault.getFileByPath(candidate.declaredByPath);
    if (!(storage instanceof TFile) || storage.extension !== "md") return null;
    const propertyRange = await this.frontmatterPropertyLineRange(storage, candidate.fieldName);
    if (!propertyRange) return null;

    for (const evidence of evidenceItems) {
      if (evidence === candidate) continue;
      if (evidence.sourceKind !== "obsidian-link" && evidence.sourceKind !== "unresolved-link") return null;
      if (evidence.declaredByPath !== candidate.declaredByPath || evidence.declaredTargetPath !== candidate.declaredTargetPath) return null;
      const locations = await this.relationshipEvidenceLocations(evidence);
      // Obsidian's resolvedLinks table also counts links declared in YAML, while CachedMetadata.links
      // may omit their source positions. A positioned occurrence must live inside this one property
      // block. If no source position exists, verify the property block itself resolves to the same
      // target before treating the generic link evidence as a mirrored cache view. A body occurrence
      // still appears through CachedMetadata.links and therefore makes direct unlinking ambiguous.
      if (locations.length) {
        if (locations.some((location) =>
          location.path !== storage.path ||
          location.line < propertyRange.start ||
          location.line > propertyRange.end
        )) return null;
        continue;
      }
      if (!(await this.frontmatterPropertyContainsTarget(storage, propertyRange, candidate.declaredTargetPath))) return null;
    }
    return current() ? candidate : null;
  }

  /** Capture a supported exact property and both native identities before displaying confirmation. */
  captureFrontmatterUnlinkExpectation(evidence: RelationEvidence): FrontmatterUnlinkExpectation | null {
    const declarationKey = frontmatterDeclarationKey(evidence);
    if (declarationKey === null || !evidence.fieldName) return null;
    const storage = this.app.vault.getFileByPath(evidence.declaredByPath);
    const target = this.index.get(evidence.declaredTargetPath);
    if (!storage || storage.extension !== "md" || !target || target.isFolder || target.isTag) return null;
    const frontmatter: unknown = this.app.metadataCache.getFileCache(storage)?.frontmatter;
    if (!isUnknownRecord(frontmatter)) return null;
    const keys = Object.keys(frontmatter).filter(
      /** Multiple normalized YAML keys are ambiguous and cannot be silently collapsed. */
      key => normalizeFieldName(key) === normalizeFieldName(evidence.fieldName!));
    if (keys.length !== 1) return null;
    // Dry-run eligibility must honor the existing writer's admission bound before parsing or
    // copying values. This is the same inequality, not a new edit limit or a successful-write gate.
    try {
      const payload = relationshipMetadataPayload(frontmatter, new Set([normalizeFieldName(evidence.fieldName)]));
      if (4 * storage.stat.size + 4 * payload.length > SOURCE_DECODE_BUDGET_BYTES) return null;
    } catch { return null; }
    const value = frontmatter[keys[0]];
    if (!this.valueContainsTarget(value, storage, target)) return null;
    try { this.removeTargetFromValue(value, storage, target); } catch { return null; }
    return { storage, target: this.app.vault.getFileByPath(evidence.declaredTargetPath),
      storagePath: evidence.declaredByPath, targetPath: evidence.declaredTargetPath, fieldKey: keys[0], declarationKey,
      viewSourcePath: evidence.sourcePath, viewTargetPath: evidence.targetPath };
  }

  /** Reverse only one explicitly selected physical declaration. Replacement metadata must be
   * durably observed and published before the canonical selected-source remover is invoked.
   * Retrying appends idempotently to the same field; it never creates files or clears other fields. */
  reverseFrontmatterEvidence(evidence: RelationEvidence, approved: FrontmatterUnlinkExpectation,
    beforeMutation: () => boolean): Promise<RelationshipReversalResult> {
    const key = frontmatterDeclarationKey(evidence);
    if (!key || !evidence.fieldName || !["parent", "child", "left", "right", "previous", "next"].includes(evidence.declaredRole)) {
      return Promise.reject(new Error(this.translator("relationship.flipUnavailable")));
    }
    const existing = this.relationshipReversals.get(key); if (existing) return existing;
    const field = this.inverseOntologyField(evidence.fieldName, evidence.declaredRole as RelationshipRole);
    const role = this.ontologyRoleForField(evidence.fieldName);
    /** Both physical incarnations and the selected ontology interpretation remain exact across awaits. */
    const current = (): boolean => beforeMutation() && !this.unloading && role === evidence.declaredRole && approved.declarationKey === key
      && approved.storage.path === approved.storagePath && approved.target?.path === approved.targetPath
      && this.app.vault.getFileByPath(approved.storagePath) === approved.storage
      && this.app.vault.getFileByPath(approved.targetPath) === approved.target
      && this.ontologyRoleForField(evidence.fieldName!) === role
      && this.inverseOntologyField(evidence.fieldName!, evidence.declaredRole as RelationshipRole) === field;
    const task = this.index.withForegroundPriority(async (): Promise<RelationshipReversalResult> => {
      if (!current()) throw new Error(this.translator("explain.removeSourceChanged"));
      const [owner, receiving] = await this.prepareRelationshipMutation(approved.storagePath, approved.targetPath, approved.storage, approved.target);
      const file = eligibleRelationshipOwner(this.app, receiving);
      if (!file || !current()) throw new Error(this.translator("relationship.flipUnavailable"));
      const declaration = this.index.evidenceBetween(approved.viewSourcePath, approved.viewTargetPath).some(/** Fresh provenance must name the selected physical declaration. */ item => frontmatterDeclarationKey(item) === key);
      if (!declaration) {
        // Missing canonical provenance alone is not a completed retry: a changed role or stale
        // source view may hide a property that is still physically present. Require its observed
        // absence before recognizing an already committed replacement as success.
        const original = this.app.metadataCache.getFileCache(approved.storage);
        if (!original || Object.keys(original.frontmatter ?? {}).some(/** Every equivalent physical spelling must have lost this target. */ name =>
          normalizeFieldName(name) === normalizeFieldName(evidence.fieldName!) && this.valueContainsTarget(original.frontmatter![name], approved.storage, receiving))) {
          throw new Error(this.translator("explain.removeSourceChanged"));
        }
        const fm = this.app.metadataCache.getFileCache(file)?.frontmatter ?? {};
        const fields = Object.keys(fm).filter(/** A completed retry must still have one unambiguous inverse property. */ name => normalizeFieldName(name) === normalizeFieldName(field));
        if (fields.length === 1 && this.valueContainsTarget(fm[fields[0]], file, owner)) return {state: "reversed"};
        throw new Error(this.translator("explain.removeSourceChanged"));
      }
      // The original is still present. Never delete it if the replacement write/observation fails.
      try {
        await this.addRelationshipOntology(file, owner, field, undefined, current, true);
      } catch (error) {
        if (error instanceof SavedRelationshipPendingError) return {state: "pending", stage: "replacement"};
        throw error;
      }
      try {await this.publishSavedRelationship(owner.path, receiving.path);}
      catch {
        // The replacement has already been observed on disk. Even an unexpected publication
        // exception is pending saved work, never permission to remove the original declaration.
        return {state: "pending", stage: "replacement"};
      }
      if (!current()) return {state: "pending", stage: "replacement"};
      try {
        const removed = await this.unlinkFrontmatterEvidence(evidence, approved, current);
        return removed ? {state: "reversed"} : {state: "pending", stage: "removal"};
      } catch {
        // A native removal can already be durable. Report only what is known: replacement saved,
        // removal not yet confirmed. A fresh explicit retry reuses the same idempotent intent.
        return {state: "pending", stage: "removal"};
      }
    }).finally(/** Release exact coalescing ownership without retaining settled native identities. */ () => {if (this.relationshipReversals.get(key) === task) this.relationshipReversals.delete(key);});
    this.relationshipReversals.set(key, task); return task;
  }

  /**
   * Remove one reauthorized declaration. A details confirmation supplies pre-approval identities and
   * a mounted-generation guard; once the native mutation starts its publication is plugin-owned.
   */
  async unlinkFrontmatterEvidence(evidence: RelationEvidence, expectation?: FrontmatterUnlinkExpectation, beforeMutation?: () => boolean): Promise<boolean> {
    // Capture outside priority acquisition too: that acquisition may await and paths can be reused.
    const approved = expectation ?? this.captureFrontmatterUnlinkExpectation(evidence);
    if (!approved) return false;
    /** A rename requires a fresh displayed declaration; replacement and stale UI cannot authorize this write. */
    const current = (): boolean => beforeMutation?.() !== false
      && approved.storage.path === approved.storagePath && (!approved.target || approved.target.path === approved.targetPath)
      && approved.storagePath === evidence.declaredByPath && approved.targetPath === evidence.declaredTargetPath
      && approved.viewSourcePath === evidence.sourcePath && approved.viewTargetPath === evidence.targetPath
      && approved.declarationKey === frontmatterDeclarationKey(evidence)
      && this.app.vault.getFileByPath(approved.storagePath) === approved.storage
      && this.app.vault.getFileByPath(approved.targetPath) === approved.target;
    return this.index.withForegroundPriority(/** Own exact pair readiness and canonical publication without tying saved work to a modal. */ async () => {
      if (!current() || evidence.sourceKind !== "frontmatter-ontology" || !evidence.fieldName) return false;
      const storage = approved.storage;
      const targetIdentity = approved.target;
      const [, target] = await this.prepareRelationshipMutation(evidence.declaredByPath, evidence.declaredTargetPath, storage, targetIdentity);
      if (!current() || storage.extension !== "md" || !target) return false;
      // Raw payloads contain the whole property. Another target's legitimate edit may change that
      // payload without changing this exact declaration; owner/target/field/role/direction must match.
      /** Reauthorize the canonical declaration again inside the awaited native read callback. */
      // Reverse views invert direction without changing the physical declaring note. Reauthorize
      // in the approved view orientation so its direction remains an exact part of the tuple.
      const currentDeclaration = (): boolean => this.index.evidenceBetween(approved.viewSourcePath, approved.viewTargetPath).some(
        /** Attempt-local IDs and mutable raw property payloads are not approval coordinates. */
        item => frontmatterDeclarationKey(item) === approved.declarationKey);
      if (!currentDeclaration()) return false;

      this.pruneManagedMetadataWrites();
      this.managedMetadataWrites.set(storage.path, Date.now() + 15000);
      let changed = false;
      const wanted = normalizeFieldName(evidence.fieldName);
      await this.mutateRelationshipMetadata(storage, new Set([wanted]), /** Native reread validates the exact approved field before assigning a privately transformed value. */ (frontmatter: Record<string, unknown>) => {
        const keys = Object.keys(frontmatter).filter(/** Native read may reveal new key ambiguity after approval. */ key => normalizeFieldName(key) === wanted);
        if (!current() || !currentDeclaration() || keys.length !== 1 || keys[0] !== approved.fieldKey) throw new Error(this.translator("explain.removeSourceChanged"));
        const key = keys[0], value = frontmatter[key];
        if (!this.valueContainsTarget(value, storage, target)) throw new Error(this.translator("explain.removeSourceChanged"));
        const next = this.removeTargetFromValue(value, storage, target);
        if (this.valueContainsTarget(next, storage, target)) throw new Error(this.translator("explain.removeUnsupported"));
        if (next === undefined) delete frontmatter[key];
        else frontmatter[key] = next;
        changed = true;
      }, target.path, current);

      if (!changed) return false;
      await this.publishSavedRelationship(storage.path, target.path);
      return true;
    });
  }

  /** Resolve source locations for pair evidence while keeping actual note content untouched and localizing unavailable-source feedback. */
  async relationshipEvidenceLocations(evidence: RelationEvidence, locateProperty?: (name: string) => RelationshipPropertyLocation | null): Promise<RelationshipEvidenceLocations> {
    const membership = evidence.sourceKind === "tag-tree" ? tagMembershipPair(this.index.get(evidence.sourcePath), this.index.get(evidence.targetPath)) : null;
    const file = membership?.note.file ?? this.app.vault.getFileByPath(evidence.declaredByPath);
    if (!file || file.extension !== "md") return [];

    const positions: RelationshipEvidenceLocations = [];
    const add = (line: number, label: string, start?: number, end?: number) => {
      const safeLine = Math.max(0, Math.floor(line));
      if (positions.some(/** Localized labels never identify distinct same-line physical links. */ item => start !== undefined
        ? item.start === start && item.end === end : item.line === safeLine && item.label === label)) return;
      positions.push({ path: file.path, line: safeLine, label, start, end });
    };

    if (membership) {
      const tag = graphTagValue(membership.tag)?.toLocaleLowerCase();
      for (const occurrence of this.app.metadataCache.getFileCache(file)?.tags ?? []) {
        if (occurrence.tag.replace(/^#/, "").toLocaleLowerCase() === tag) add(occurrence.position.start.line, this.translator("evidence.navigateLine", { line: occurrence.position.start.line + 1 }));
      }
      return positions;
    }

    if (evidence.sourceKind === "inline-ontology" || evidence.sourceKind === "body-url"
      || evidence.sourceKind === "property-url" && evidence.line !== undefined) {
      if (evidence.line) add(evidence.line - 1, this.translator("evidence.navigateLine", { line: evidence.line }));
      return positions;
    }

    if (evidence.sourceKind === "obsidian-link" || evidence.sourceKind === "unresolved-link") {
      const cache = this.app.metadataCache.getFileCache(file);
      const linkCaches = [...(cache?.links ?? []), ...(cache?.embeds ?? [])];
      const targetLower = evidence.declaredTargetPath.replace(/\.md$/i, "").toLocaleLowerCase();
      const targetBase = targetLower.split("/").pop() ?? targetLower;
      /** Native resolution and the existing unresolved-path rule own both body and property mirrors. */
      const matchesReference = (link: string): boolean => {
        const resolved = this.app.metadataCache.getFirstLinkpathDest(link, file.path);
        let matches = resolved?.path === evidence.declaredTargetPath;
        if (!matches && !resolved && evidence.sourceKind === "unresolved-link") {
          const raw = link.split("#", 1)[0].trim().replace(/\.md$/i, "").toLocaleLowerCase();
          matches = raw === targetLower || raw === targetBase || raw.split("/").pop() === targetBase;
        }
        return matches;
      };
      const matchingLinks: Array<{line: number; start: number; end: number}> = [];
      for (const link of linkCaches) {
        if (matchesReference(link.link)) matchingLinks.push({line: link.position.start.line, start: link.position.start.offset, end: link.position.end.offset});
      }
      matchingLinks.forEach((link, index) => add(
        link.line,
        matchingLinks.length > 1 ? this.translator("evidence.navigateLinkNumber", { index: index + 1 }) : this.translator("evidence.navigateLink"), link.start, link.end,
      ));
      for (const link of cache?.frontmatterLinks ?? []) {
        if (!matchesReference(link.link)) continue;
        // Obsidian reports property paths such as Parent.0. Dotted physical keys can be
        // ambiguous; retain located body cards but never grant a guessed direct destination.
        const fields = Object.keys(cache?.frontmatter ?? {}).filter(/** Only a unique native top-level property can own this reference. */ name => link.key === name || link.key.startsWith(name + "."));
        const field = fields.length === 1 ? fields[0] : null;
        const range: RelationshipPropertyLocation | null = field ? locateProperty ? locateProperty(field) : await this.frontmatterPropertyLineRange(file, field) : null;
        if (!range || !field) {positions.incomplete = true;continue;}
        add(range.start, this.translator("evidence.navigateProperty", {field}), range.startOffset, range.endOffset);
      }
      return positions;
    }

    if (evidence.sourceKind === "frontmatter-ontology" || evidence.sourceKind === "date-property" || evidence.sourceKind === "property-url") {
      const fieldName = evidence.fieldName;
      if (!fieldName) return positions;
      const propertyRange = await this.frontmatterPropertyLineRange(file, fieldName);
      if (propertyRange) add(propertyRange.start, this.translator("evidence.navigateProperty", { field: fieldName }));
    }

    return positions;
  }

  /** Resolve one complete, explicitly defined physical source without preparing unknown pair
   * authority. Captured source/native revisions retire asynchronous reads and later menu clicks. */
  async singleRelationshipSourceLocation(sourcePath: string, targetPath: string, current: () => boolean): Promise<Readonly<{path: string; line: number; current: () => boolean}> | null> {
    if (!current() || !this.index.isSemanticWriteReady(sourcePath, targetPath)) return null;
    const explanation = this.index.explainRelationship(sourcePath, targetPath);
    if (!explanation?.decisions.some(/** Inferred-only edges cannot grant direct navigation and need no source reads. */ row => row.active && row.evidence.relationType === RelationType.DEFINED)) return null;
    const revision = this.getIndexSourceRevision(), evidence = explanation.decisions.map(/** Preserve exact declared provenance while observing physical sources. */ row => row.evidence);
    const signature = JSON.stringify(explanation.decisions), files = new Map(evidence.map(/** Every source owner retains its actual native incarnation. */ row => {
      const file = this.app.vault.getFileByPath(row.declaredByPath);return [row.declaredByPath, {file, mtime: file?.stat.mtime, size: file?.stat.size}] as const;
    }));
    const valid = /** No old physical line may be opened after an edit, source replacement or policy change. */ (): boolean => !this.unloading && current() && this.getIndexSourceRevision() === revision
      && this.index.isSemanticWriteReady(sourcePath, targetPath) && JSON.stringify(this.index.explainRelationship(sourcePath, targetPath)?.decisions) === signature
      && [...files].every(/** Same-stat native replacement is still a different source. */ ([path, row]) => !!row.file && row.file.extension === "md" && this.app.vault.getFileByPath(path) === row.file && row.file.path === path && row.file.stat.mtime === row.mtime && row.file.stat.size === row.size);
    if (!valid()) return null;
    const sections = await this.relationshipEvidenceSectionsBatch(evidence);if (!valid()) return null;
    const grouped = groupRelationshipSourceOccurrences(explanation.decisions, sections);
    if (grouped.groups.length !== 1 || grouped.unlocated.length) return null;
    const occurrence = grouped.groups[0];
    if (!occurrence.decisions.some(/** An inferred-only occurrence never grants direct source navigation. */ row => row.active && row.evidence.relationType === RelationType.DEFINED)) return null;
    return {path: occurrence.section.path, line: occurrence.section.occurrence?.line ?? occurrence.section.startLine, current: valid};
  }

  /** Acquire source sections for the requested evidence batch and preserve provenance; localize only plugin-owned fallback copy. */
  async relationshipEvidenceSectionsBatch(evidences: readonly RelationEvidence[]): Promise<Map<string, RelationshipSourceSection[]>> {
    const result = new Map<string, RelationshipSourceSection[]>();
    for (const evidence of evidences) result.set(evidence.id, []);

    const groups = new Map<string, { file: TFile; evidences: RelationEvidence[] }>();
    for (const evidence of evidences) {
      const membership = evidence.sourceKind === "tag-tree" ? tagMembershipPair(this.index.get(evidence.sourcePath), this.index.get(evidence.targetPath)) : null;
      const file = membership?.note.file ?? this.app.vault.getFileByPath(evidence.declaredByPath);
      if (!file || file.extension !== "md") continue;
      const group = groups.get(file.path) ?? { file, evidences: [] };
      group.evidences.push(evidence);
      groups.set(file.path, group);
    }

    await Promise.all([...groups.values()].map(async ({ file, evidences: fileEvidences }) => {
      // One source read/split per document, even if a connection has dozens of evidence records in
      // the same long note. Edge Properties is on-demand, but it should still stay cheap to skim.
      const content = await this.app.vault.cachedRead(file);
      const lines = content.split(/\r?\n/);
      const offsets: number[] = [];let offset = 0;
      for (const line of content.split("\n")) {offsets.push(offset);offset += line.length + 1;}
      const keyPattern = /^(\s*)(?:"([^"]+)"|'([^']+)'|([^:#][^:]*?))\s*:/;
      const frontmatterPropertyRanges = (): Array<{ start: number; end: number; key: string }> => {
        if (lines[0]?.trim() !== "---") return [];
        const ranges: Array<{ start: number; end: number; key: string }> = [];
        for (let line = 1; line < lines.length; line += 1) {
          const text = lines[line];
          const trimmed = text.trim();
          if (trimmed === "---" || trimmed === "...") break;
          const match = text.match(keyPattern);
          if (!match || match[1].length !== 0) continue;
          const key = (match[2] ?? match[3] ?? match[4] ?? "").trim();
          if (!key) continue;
          let rangeEnd = line;
          for (let nextLine = line + 1; nextLine < lines.length; nextLine += 1) {
            const nextText = lines[nextLine];
            const nextTrimmed = nextText.trim();
            if (nextTrimmed === "---" || nextTrimmed === "...") break;
            const nextKey = nextText.match(keyPattern);
            if (nextKey && nextKey[1].length === 0) break;
            rangeEnd = nextLine;
          }
          ranges.push({ start: line, end: rangeEnd, key });
          line = rangeEnd;
        }
        return ranges;
      };
      const propertyRanges = frontmatterPropertyRanges();
      const paragraphRange = (line: number): { start: number; end: number } => {
        const clamped = Math.max(0, Math.min(lines.length - 1, line));
        const frontmatterRange = propertyRanges.find((range) => range.start <= clamped && clamped <= range.end);
        if (frontmatterRange) return { start: frontmatterRange.start, end: frontmatterRange.end };
        let start = clamped;
        let end = clamped;
        const isBoundary = (text: string): boolean => {
          const trimmed = text.trim();
          return trimmed === "" || trimmed === "---" || trimmed === "..." || /^#{1,6}\s+/.test(trimmed);
        };
        while (start > 0 && !isBoundary(lines[start - 1])) start -= 1;
        while (end + 1 < lines.length && !isBoundary(lines[end + 1])) end += 1;
        return { start, end };
      };
      const propertyRange = (fieldName: string): { start: number; end: number } | null => {
        const wanted = normalizeFieldName(fieldName);
        const range = propertyRanges.find((candidate) => normalizeFieldName(candidate.key) === wanted);
        return range ? { start: range.start, end: range.end } : null;
      };

      for (const evidence of fileEvidences) {
        const make = (startLine: number, endLine: number, label: string, occurrence?: RelationshipSourceSection["occurrence"]): RelationshipSourceSection => ({
          id: `${file.path}:${startLine}:${endLine}:${evidence.id}`,
          path: file.path, startLine, endLine, label,
          text: lines.slice(startLine, endLine + 1).join("\n"),
          sourceKind: evidence.sourceKind,
          occurrence: occurrence ?? {start: offsets[startLine] ?? 0, end: (offsets[endLine] ?? 0) + (lines[endLine]?.length ?? 0), line: startLine},
        });
        let sections: RelationshipSourceSection[] = [];
        if ((evidence.sourceKind === "frontmatter-ontology" || evidence.sourceKind === "date-property"
          || evidence.sourceKind === "property-url" && evidence.line === undefined) && evidence.fieldName) {
          const range = propertyRange(evidence.fieldName);
          sections = range ? [make(range.start, range.end, this.translator("evidence.property", { field: evidence.fieldName }))] : [];
        } else if ((evidence.sourceKind === "inline-ontology" || evidence.sourceKind === "body-url" || evidence.sourceKind === "property-url") && evidence.line) {
          const range = paragraphRange(evidence.line - 1);
          sections = [make(range.start, range.end, this.translator("evidence.paragraphAroundLine", { line: evidence.line }),
            {start: evidence.start ?? offsets[evidence.line - 1] ?? 0, end: evidence.end ?? (offsets[evidence.line - 1] ?? 0) + (lines[evidence.line - 1]?.length ?? 0), line: evidence.line - 1})];
        } else if (evidence.sourceKind === "tag-tree") {
          const locations = await this.relationshipEvidenceLocations(evidence);
          const seen = new Set<number>();
          for (const location of locations) {
            if (seen.has(location.line)) continue;
            seen.add(location.line);
            sections.push(make(location.line, location.line, this.translator("evidence.navigateLine", { line: location.line + 1 })));
          }
        } else if (evidence.sourceKind === "obsidian-link" || evidence.sourceKind === "unresolved-link") {
          const locations = await this.relationshipEvidenceLocations(evidence, /** Reuse this batch's single source read, including all native YAML-link mirrors. */ field => {
            const range = propertyRange(field);return range ? {...range, startOffset: offsets[range.start], endOffset: (offsets[range.end] ?? 0) + (lines[range.end]?.length ?? 0)} : null;
          });
          const seen = new Set<string>();
          for (const location of locations) {
            const range = paragraphRange(location.line);
            const key = `${location.start ?? location.line}:${location.end ?? location.line}`;
            if (seen.has(key)) continue;
            seen.add(key);
            sections.push(make(range.start, range.end, locations.length > 1 ? this.translator("evidence.linkOccurrenceLine", { line: location.line + 1 }) : this.translator("evidence.linkLine", { line: location.line + 1 }),
              {start: location.start ?? offsets[location.line] ?? 0, end: location.end ?? (offsets[location.line] ?? 0) + (lines[location.line]?.length ?? 0), line: location.line}));
          }
          if (locations.incomplete) for (const section of sections) section.incomplete = true;
        }
        result.set(evidence.id, sections);
      }
    }));
    return result;
  }

  async relationshipEvidenceSections(evidence: RelationEvidence): Promise<RelationshipSourceSection[]> {
    return (await this.relationshipEvidenceSectionsBatch([evidence])).get(evidence.id) ?? [];
  }

  async openRelationshipEvidenceLocation(
    location: { path: string; line: number },
    hostLeaf?: WorkspaceLeaf,
  ): Promise<void> {
    const session = this.documentSession(hostLeaf); if (hostLeaf && !session) return;
    const file = this.app.vault.getFileByPath(location.path);
    if (!file || file.extension !== "md") return;

    const sidecarLeaf = hostLeaf ? this.availableSidecarLeaf(hostLeaf) : null;
    const leaf = sidecarLeaf ?? this.app.workspace.getLeaf("tab");
    if (session) session.lastDocumentLeaf = leaf;

    // Provenance navigation is a temporary inspection action. When an adjacent companion sidecar
    // exists, reuse that pane instead of spawning an unrelated tab, but do not make the evidence
    // note the new K-Plex center merely because the pinned sidecar emitted a file-open event.
    if (sidecarLeaf && session) {
      session.suppression = { path: file.path, until: Date.now() + 1500 };
    }

    // Force a native Markdown view even for .excalidraw.md so the provenance location is visible
    // as editable source text. The second argument is ephemeral view state; it scrolls to the
    // evidence line without persisting that transient navigation position in the workspace state.
    if (hostLeaf) await this.syncSidecarToPage(hostLeaf, {file, url: null}, leaf, {active: !sidecarLeaf, sourceMode: true, markdown: true, line: location.line});
    else {
      await leaf.setViewState({type: "markdown", state: {file: file.path, mode: "source"}, active: true}, {line: location.line});
      if (this.leafIsAttached(leaf) && this.app.vault.getFileByPath(file.path) === file) await this.app.workspace.revealLeaf(leaf);
    }
  }

  private async ensureFolderPath(folderPath: string, canEdit: () => boolean = () => true): Promise<void> {
    const normalized = normalizePath(folderPath);
    if (!normalized || normalized === "/") return;
    let current = "";
    for (const part of normalized.split("/").filter(Boolean)) {
      current = current ? `${current}/${part}` : part;
      if (!this.app.vault.getAbstractFileByPath(current)) {
        if (!canEdit()) throw new Error(this.translator("addRelated.endpointChanged"));
        try { await this.app.vault.createFolder(current); } catch { /* concurrent creation */ }
      }
    }
  }

  /** Create the requested physical note in its target folder and localize user-visible errors without changing vault path semantics. */
  private async createNewFileInFolder(leafName: string, kind: GhostMaterializationKind, configuredFolder: string, parentCurrent?: () => boolean, templatePath?: string): Promise<TFile | null> {
    if (kind === "markdown" && templatePath) {
      const folder = this.settings.markdownTemplateFolder, template = this.app.vault.getFileByPath(templatePath);
      if (!template || !markdownTemplateFiles(this.app, folder).includes(template)
        || this.drawingTemplateOptions()?.files.some(file => file === template)) throw new Error(this.translator("template.changed"));
      const path = template.path, mtime = template.stat.mtime, size = template.stat.size;
      /** Revoke an unstarted native create when the captured source, preference or caller retires
       * during folder creation; the same fence also owns preparation and template publication. */
      const current = (): boolean => !this.unloading && (!parentCurrent || parentCurrent()) && this.settings.markdownTemplateFolder === folder
        && this.app.vault.getFileByPath(path) === template && template.path === path && template.stat.mtime === mtime && template.stat.size === size;
      const run = await prepareMarkdownTemplate(this.app, template, leafName,
        current,
        () => new Error(this.translator("template.changed")), () => new Error(this.translator("template.unsupported")));
      const destination = normalizePath(configuredFolder ? `${configuredFolder}/${leafName}.md` : `${leafName}.md`);
      return this.createFileWithAutomation(() => this.createNativeFileInFolder(leafName, kind, configuredFolder, current), {path: destination, run});
    }
    if (kind === "excalidraw" && templatePath && !this.drawingTemplateOptions()?.files.some(file => file.path === templatePath))
      throw new Error(this.translator("template.kindMismatch"));
    return this.createFileWithAutomation(() => this.createNativeFileInFolder(leafName, kind, configuredFolder, parentCurrent, templatePath));
  }

  /** Native creators that write properties or open the new file share this optional template barrier. */
  async createFileWithAutomation(create: () => Promise<TFile>, explicit?: ExplicitCreationTemplate): Promise<TFile>;
  async createFileWithAutomation(create: () => Promise<TFile | null>, explicit?: ExplicitCreationTemplate): Promise<TFile | null>;
  async createFileWithAutomation(create: () => Promise<TFile | null>, explicit?: ExplicitCreationTemplate): Promise<TFile | null> {
    const file = await this.fileCreationAutomation.create(create, explicit);
    if (file?.extension === "md") this.createdNotesAwaitingMetadata.add(file);
    return file;
  }

  /** A retry reuses the original template receipt instead of bypassing unfinished creation. */
  async waitForCreatedFileAutomation(file: TFile): Promise<void> {
    await this.fileCreationAutomation.wait(file);
    if (file.extension === "md") this.createdNotesAwaitingMetadata.add(file);
  }

  /** Native creation and existing drawing-template ownership stay intact behind one automation barrier. */
  private async createNativeFileInFolder(leafName: string, kind: GhostMaterializationKind, configuredFolder: string, parentCurrent?: () => boolean, templatePath?: string, markdown = ""): Promise<TFile | null> {
    const normalizedFolder = configuredFolder ? normalizePath(configuredFolder) : "";
    if (parentCurrent && !parentCurrent()) throw new Error(this.translator("addRelated.endpointChanged"));
    await this.ensureFolderPath(normalizedFolder, parentCurrent);
    if (parentCurrent && !parentCurrent()) throw new Error(this.translator("addRelated.endpointChanged"));

    const proposedName = `${leafName}.md`;
    const destination = normalizePath(normalizedFolder ? `${normalizedFolder}/${proposedName}` : proposedName);
    if (kind === "markdown" && this.app.vault.getAbstractFileByPath(destination)) {
      new Notice(this.translator("file.existsAt", { path: destination }), 3000);
      return null;
    }

    // Mark the predicted path before creation because Obsidian may emit vault:create synchronously
    // inside create()/the Excalidraw API. K-Plex materializes the page itself as soon as the
    // returned TFile is available, so that event must not schedule a redundant whole-vault build.
    this.managedCreatedPaths.set(destination, Date.now() + MANAGED_CREATED_PATH_TTL_MS);
    const alternateExcalidrawPaths = kind === "excalidraw"
      ? ["excalidraw.md", "excalidraw"].map((extension) => normalizePath(normalizedFolder ? `${normalizedFolder}/${leafName}.${extension}` : `${leafName}.${extension}`))
      : [];
    for (const path of alternateExcalidrawPaths) this.managedCreatedPaths.set(path, Date.now() + MANAGED_CREATED_PATH_TTL_MS);

    const drawingBridge = kind === "excalidraw" ? drawingAutomation() : null;
    if (drawingBridge) {
      const bridge = drawingBridge;
      const ea = bridge.getAPI!();
      try {
        const templateFile = templatePath ? this.app.vault.getFileByPath(templatePath) : null;
        if (templatePath && !templateFile) throw new Error(this.translator("addRelated.endpointChanged"));
        const exactPath = bridge.getDrawingFilePath!(leafName, normalizedFolder);
        const createdPath = await ea.create!({exactPath, templatePath: templatePath || undefined, silent: true,
          validateBeforeCreate: () => {
            if (this.unloading || parentCurrent && !parentCurrent()
              || templatePath && this.app.vault.getFileByPath(templatePath) !== templateFile) throw new Error(this.translator("addRelated.endpointChanged"));
          }});
        const file = this.app.vault.getFileByPath(createdPath);
        if (!file) throw new Error(this.translator("error.excalidrawCreatedFileMissing"));
        this.managedCreatedPaths.set(file.path, Date.now() + MANAGED_CREATED_PATH_TTL_MS);
        this.rememberManagedCreatedFile(file);
        if (templatePath !== undefined) {
          this.settings.lastDrawingTemplatePath = templatePath;
          try { await this.saveSettings(false, false); }
          catch (error) { throw new PartialRelatedFileError(file, error); }
        }
        return file;
      } catch (error) {
        this.managedCreatedPaths.delete(destination);
        for (const path of alternateExcalidrawPaths) this.managedCreatedPaths.delete(path);
        throw error;
      } finally { ea.destroy?.(); }
    }

    if (kind === "excalidraw") {
      type RuntimePlugin = Plugin & {
        settings?: { compatibilityMode?: boolean; useExcalidrawExtension?: boolean };
        createDrawing?: (filename: string, foldername?: string) => Promise<TFile | string>;
      };
      type PluginManagerBridge = { plugins?: Record<string, RuntimePlugin> };
      const manager = (this.app as unknown as { plugins?: PluginManagerBridge }).plugins;
      const excalidraw = manager?.plugins?.["obsidian-excalidraw-plugin"];
      const compatibilityMode = excalidraw?.settings?.compatibilityMode === true;
      const useExcalidrawExtension = excalidraw?.settings?.useExcalidrawExtension !== false;
      const drawingFilename = compatibilityMode
        ? `${leafName}.excalidraw`
        : useExcalidrawExtension
          ? `${leafName}.excalidraw.md`
          : `${leafName}.md`;

      type Automate = {
        reset?: () => void;
        getAPI?: () => Automate;
        create?: (params?: { filename?: string; foldername?: string; onNewPane?: boolean; silent?: boolean }) => Promise<string>;
      };
      const globalEA = (window as unknown as { ExcalidrawAutomate?: Automate }).ExcalidrawAutomate;
      const ea = typeof globalEA?.getAPI === "function" ? globalEA.getAPI() : globalEA;

      // ExcalidrawAutomate appends `.excalidraw.md` to every explicit filename that does not end
      // in `.md`, so compatibility-mode drawings must use the plugin's lower-level creator.
      if (!compatibilityMode && ea?.create) {
        try {
          ea.reset?.();
          const createdPath = normalizePath(await ea.create({
            filename: drawingFilename,
            foldername: normalizedFolder || undefined,
            onNewPane: false,
            silent: true,
          }));
          const created = this.app.vault.getAbstractFileByPath(createdPath);
          if (!(created instanceof TFile)) throw new Error(this.translator("error.excalidrawCreatedFileMissing"));
          this.managedCreatedPaths.set(created.path, Date.now() + MANAGED_CREATED_PATH_TTL_MS);
          return this.rememberManagedCreatedFile(created);
        } catch (error) {
          this.managedCreatedPaths.delete(destination);
          for (const path of alternateExcalidrawPaths) this.managedCreatedPaths.delete(path);
          throw error;
        }
      }

      if (!excalidraw?.createDrawing) {
        this.managedCreatedPaths.delete(destination);
        for (const path of alternateExcalidrawPaths) this.managedCreatedPaths.delete(path);
        new Notice(this.translator("notice.excalidrawUnavailable"), 2200);
        return null;
      }
      try {
        const created = await excalidraw.createDrawing(drawingFilename, normalizedFolder || undefined);
        const file = typeof created === "string" ? this.app.vault.getAbstractFileByPath(normalizePath(created)) : created;
        if (!(file instanceof TFile)) throw new Error(this.translator("error.excalidrawCreatedFileMissing"));
        this.managedCreatedPaths.set(file.path, Date.now() + MANAGED_CREATED_PATH_TTL_MS);
        return this.rememberManagedCreatedFile(file);
      } catch (error) {
        this.managedCreatedPaths.delete(destination);
        for (const path of alternateExcalidrawPaths) this.managedCreatedPaths.delete(path);
        throw error;
      }
    }

    try {
      const file = await this.app.vault.create(destination, markdown);
      return this.rememberManagedCreatedFile(file);
    } catch (error) {
      this.managedCreatedPaths.delete(destination);
      throw error;
    }
  }

  /** Use native creation and retain the exact file before template automation can fail. */
  async createConvertedCanvasNote(name: string, folder: string, markdown: string,
    retain: (file: TFile) => void, current: () => boolean): Promise<TFile> {
    const destination = this.validateNoteFolderPath(folder);
    if (destination.error) throw new Error(destination.error);
    const validation = this.validateRelatedNoteName(name, destination.folderPath);
    if (!validation.valid) throw new Error(validation.error ?? this.translator("note.validation.enterValid"));
    if (validation.existing) throw new Error(this.translator("note.existsNamed", {name: validation.stem}));
    const file = await this.createFileWithAutomation(async () => {
      const created = await this.createNativeFileInFolder(validation.stem, "markdown", destination.folderPath, current, undefined, markdown);
      if (created) retain(created);
      return created;
    });
    if (!file) throw new Error(this.translator("note.existsNamed", {name: validation.stem}));
    return file;
  }

  /** Attach approved properties to the newly created file in one native metadata write. */
  async completeConvertedCanvasNote(file: TFile, noteType: string | null, links: readonly Readonly<{target: GraphPage; file: TFile; field: string}>[],
    current: () => boolean): Promise<GraphPage> {
    const path = file.path, typeField = this.settings.noteTypeField;
    const valid = (): boolean => current() && !this.unloading && file.path === path && this.app.vault.getFileByPath(path) === file
      && this.settings.noteTypeField === typeField && links.every(link => this.ontologyRoleForField(link.field)
        && link.file.path === link.target.path && this.app.vault.getFileByPath(link.target.path) === link.file);
    if (!valid()) throw new Error(this.translator("addRelated.endpointChanged"));
    const fields = new Set(links.map(link => normalizeFieldName(link.field)));
    if (noteType !== null) {fields.add(normalizeFieldName(typeField)); fields.add("tags");}
    return this.index.withForegroundPriority(async () => {
      if (fields.size) {
        try {
          await this.mutateCreatedNodeMetadata(file, fields, frontmatter => {
            if (!valid()) throw new Error(this.translator("addRelated.endpointChanged"));
            const staged = {...frontmatter};
            applyCreationProperties(staged, {noteType, properties: []}, typeField, this.translator("creation.propertiesInvalid"));
            for (const {target, field} of links) this.appendRelationshipReference(staged, file, target, field, this.referenceForPage(target, file), true);
            Object.assign(frontmatter, staged);
          });
        } catch (error) {
          if (!(error instanceof SavedRelationshipPendingError)) throw error;
        }
      }
      if (!valid()) throw new Error(this.translator("addRelated.endpointChanged"));
      return this.index.insertCreatedFile(file);
    });
  }

  /** Create a child with exact destination collision checks and existing optimistic/index reconciliation. */
  async createNewNodeInFolder(folder: GraphPage, rawName: string, kind: GhostMaterializationKind,
    capturedFolder?: TFolder, templatePath?: string, noteType: string | null = null): Promise<GraphPage | null> {
    if (!folder.isFolder) return null;
    const folderPath = folder.path === "folder:/"
      ? ""
      : folder.path.startsWith("folder:")
        ? normalizePath(folder.path.slice("folder:".length))
        : "";
    const currentFolderPath = capturedFolder?.path ?? folderPath;
    const validation = this.validateRelatedNoteName(rawName, currentFolderPath === "/" ? "" : currentFolderPath);
    if (!validation.valid) {
      new Notice(validation.error ?? this.translator("note.validation.enterValid"), 2800);
      return null;
    }
    if (validation.existing) {
      new Notice(this.translator("note.existsNamed", { name: validation.stem }), 2800);
      return null;
    }

    /** Recheck the captured folder before native creation and inside its awaited path checks. */
    const current = (): boolean => !this.unloading && (!capturedFolder ||
      (capturedFolder === this.app.vault.getRoot() ? this.app.vault.getRoot() : this.app.vault.getFolderByPath(capturedFolder.path)) === capturedFolder);
    if (!current()) throw new Error(this.translator("addRelated.endpointChanged"));
    const file = await this.createNewFileInFolder(validation.stem, kind, currentFolderPath === "/" ? "" : currentFolderPath, current, templatePath);
    if (!file) return null;
    // Foreign template execution must not hold P0 and preempt navigation or indexing.
    return this.index.withForegroundPriority(async () => {
      const displayName = await this.writeCreatedNodeDisplayName(file, rawName);
      if (noteType !== null) await this.applyNewNoteCreationMetadata(file, {noteType, properties: []}, current);
      const displayField = this.configuredDisplayNameField();
      const normalizedDisplayField = displayField ? normalizeFieldName(displayField) : "";
      return this.index.insertCreatedFile(file, displayName && (normalizedDisplayField === "alias" || normalizedDisplayField === "aliases") ? [displayName] : []);
    });
  }

  /** Context menus expose native moves for real files/folders without granting ontology writes. */
  openMoveNodeModal(page: GraphPage, hostLeaf: WorkspaceLeaf, surfaceId: string, current: () => boolean): void {
    const canEdit = this.captureCanvasEdit(hostLeaf);
    if (!canEdit()) return;
    const source = page.isFolder ? graphFolder(this.app, page) : page.file;
    if (this.unloading || !current() || page.transient || page.isTag || page.url || !source || source === this.app.vault.getRoot()) return;
    const owner = hostLeaf.view.containerEl, doc = owner.ownerDocument, generation = this.actionSurfaceHosts.get(surfaceId)?.generation;
    const dialog = new MoveNodeModal(this.app, source, this.translator,
      /** A stale menu or migrated view cannot accept a new native move. */ () => !this.unloading && canEdit() && current() && owner.isConnected && owner.ownerDocument === doc,
      /** Unload and close release only this dialog. */ () => this.actionDialogs.delete(dialog), owner);
    this.actionDialogs.set(dialog, {surfaceId, generation, hostLeaf}); dialog.open();
  }

  /** Optionally hand a committed shared folder creation back to the captured exploration. */
  openCreateInFolderModal(folder: GraphPage, hostLeaf?: WorkspaceLeaf, receipt?: {current?: () => boolean; onCreated?: (page: GraphPage) => void}): void {
    const canEdit = this.captureCanvasEdit(hostLeaf);
    if (!folder.isFolder || this.unloading || !canEdit()) return;
    const container = hostLeaf?.view.containerEl, doc = container?.ownerDocument;
    const entry = [...this.actionSurfaceHosts].find(/** Match the invoking native canvas, never an unrelated most-recent one. */ ([, host]) => host.leaf === hostLeaf);
    const dialog = new CreateFolderNoteModal(this, folder, hostLeaf, {
      current: /** Native close/migration/unload revokes all unaccepted folder creation. */ () => !this.unloading && canEdit() && (!container || container.isConnected && container.ownerDocument === doc)
        && (!entry || this.isActionSurfaceCurrent(entry[0], entry[1].generation)) && receipt?.current?.() !== false,
      onClosed: /** Release this exact creation shell from plugin lifetime ownership. */ () => this.actionDialogs.delete(dialog),
    }, true, receipt?.onCreated);
    this.actionDialogs.set(dialog, entry ? {surfaceId: entry[0], generation: entry[1].generation} : {}); dialog.open();
  }

  /** Confirm a bounded external Files payload from one captured canvas. Directory trees require
   * a physical folder parent; oversized inventories are rejected before copying any entry. */
  openExternalFileImports(origin: GraphPage, payload: ExternalImportPayload, role: RelationshipRole,
    hostLeaf: WorkspaceLeaf, surfaceId: string, receipt?: {current?: () => boolean; onCopied?: (page: GraphPage) => void}): void {
    const canEdit = this.captureCanvasEdit(hostLeaf);
    if (this.unloading || !canEdit()) return;
    if (payload.directory && !origin.isFolder) {new Notice(this.translator("fileImport.folderTargetRequired")); return;}
    const {files} = payload;
    if (!files.length && !payload.entries?.length) return;
    if (files.length > EXTERNAL_IMPORT_LIMITS.files || files.some(/** Reject the entire bounded batch rather than discarding later files. */ file => file.size > EXTERNAL_IMPORT_LIMITS.fileBytes)
      || files.reduce(/** Aggregate bytes are checked before opening any copying capability. */ (sum, file) => sum + file.size, 0) > EXTERNAL_IMPORT_LIMITS.batchBytes) {
      new Notice(this.translator("fileImport.limits", {files: EXTERNAL_IMPORT_LIMITS.files, size: 32})); return;
    }
    if (origin.isTag || origin.transient || !origin.isFolder && !eligibleRelationshipOwner(this.app, origin) && !files.every(/** A Markdown import can own the inverse property for an attachment or URL parent. */ file => /\.md$/i.test(file.name))) {new Notice(this.translator("error.relationshipRequiresMarkdownEndpoint")); return;}
    const container = hostLeaf.view.containerEl, doc = container.ownerDocument;
    const generation = this.actionSurfaceHosts.get(surfaceId)?.generation;
    const dialog = new ExternalFileImportBatchModal(this, origin, payload, "child", hostLeaf,
      /** The originating canvas and native document, not the active editor, authorize later import acceptance. */ () => !this.unloading && canEdit() && container.isConnected && container.ownerDocument === doc
        && (generation === undefined || this.isActionSurfaceCurrent(surfaceId, generation)) && receipt?.current?.() !== false,
      /** Unload/migration releases the exact batch and all of its per-file child composers. */ () => this.actionDialogs.delete(dialog), receipt?.onCopied);
    this.actionDialogs.set(dialog, {surfaceId, generation, hostLeaf}); dialog.open();
  }

  /** Reuse one plugin-owned metadata queue for assignment and unlink, including actions from other windows. */
  private structuralDropOwner(): StructuralNodeDropActions {
    this.structuralDrops ??= new StructuralNodeDropActions(this.app, this.translator,
      /** Reuse exact-file saved-metadata observation and plugin cancellation ownership. */ (file, fields, mutate) => this.mutateCreatedNodeMetadata(file, fields, mutate), () => this.settings.noteTypeField,
      {needed: () => this.settings.confirmCanvasFolderMove !== false, skip: () => this.skipFolderConfirmation("confirmCanvasFolderMove")});
    return this.structuralDrops;
  }

  /** Reuse the plugin's native metadata/convergence lifetime, keeping real property edits on
   * ordinary incremental indexing. No managed relationship feedback or whole-vault work. */
  private canvasPropertyOwner(): CanvasPropertyAssignmentActions {
    this.canvasPropertyAssignments ??= new CanvasPropertyAssignmentActions(this.app, this.translator,
      () => [...this.allOntologyFields(), this.settings.noteTypeField, this.settings.primaryTagField, this.settings.thumbnailProperty,
        this.settings.nodeImageProperty, ...this.settings.nameFields.split(",").map(name => name.trim())],
      async (file, field, mutate, current) => {
        await writeRelationshipMetadata(this.app, file, new Set([normalizeFieldName(field)]), mutate, {
          own: cancel => {this.relationshipWriteCancels.add(cancel);return () => {this.relationshipWriteCancels.delete(cancel);};},
          pending: () => {new Notice(this.translator("note.savedMetadataPending"), 4000);},
          savedPendingMessage: () => this.translator("note.savedMetadataPending"),
          current: () => !this.unloading && current(), preparingMessage: () => this.translator("assignment.unavailable"),
        });
      });
    return this.canvasPropertyAssignments;
  }
  /** Shared action/drop admission supplies no relationship removal or document navigation. */
  canAssignCanvasProperty(page: GraphPage, assignment: PlexPropertyAssignment): boolean {
    return !this.unloading && this.canvasPropertyOwner().eligible(page, assignment);
  }
  /** Both drag/drop and the accessible node action use this one captured native confirmation. */
  openCanvasPropertyAssignment(request: CanvasPropertyAssignmentRequest): boolean {
    return !this.unloading && this.canvasPropertyOwner().open(request);
  }
  /** At most one applied-value-guarded field receipt belongs to each live canvas. */
  canUndoCanvasPropertyAssignment(scope: HTMLElement): boolean {return !this.unloading && !!this.canvasPropertyAssignments?.canUndo(scope);}
  /** Undo uses the same native writer; it cannot overwrite a later field value. */
  undoCanvasPropertyAssignment(scope: HTMLElement): boolean {return !this.unloading && !!this.canvasPropertyAssignments?.undo(scope);}

  /** Handle explicit structural drops without changing ontology relationship semantics. */
  openStructuralNodeDrop(origin: GraphPage, target: GraphPage, options: StructuralDropOptions = {}): boolean {
    if (origin.isTag && target.isTag) {
      const move = tagHierarchyDrop(origin, target, options.semanticRole ?? "parent");
      return !!move && this.openTagRename(move.from, move.to, options.current);
    }
    return !this.unloading && this.structuralDropOwner().open(origin, target, options);
  }

  canRenameTags(): boolean {return !this.unloading && !!nativeTagRename(this.app);}

  /** Context menus and structural gestures share the same capability, review and write owner. */
  openTagRename(from: string, to: string | null, current: () => boolean = () => true): boolean {
    if (!this.canRenameTags() || !current()) return false;
    this.tagRenames ??= new TagRenameActions(this.app, this.translator, () => this.settings, async tagRename => {
      await this.updateStyleSettings(() => {}, this.captureAppearanceOwner(), {tagRename});
    });
    return this.tagRenames.open(from, to, current);
  }

  openTagMoveToRoot(page: GraphPage, current: () => boolean): boolean {
    const from = graphTagValue(page), to = from && reparentedTagPath(from, null);
    return !!from && !!to && this.openTagRename(from, to, current);
  }

  /** Move an explicitly dropped native folder using the existing structural confirmation. */
  openCanvasFolderDrop(source: TFolder, target: TFolder, immediateMove: boolean, current?: () => boolean): boolean {
    return !this.unloading && this.structuralDropOwner().openFolderMove(source, target, immediateMove, current);
  }

  openCanvasGroupMove(pages: readonly GraphPage[], folder: GraphPage, current: () => boolean): boolean {
    return !this.unloading && this.structuralDropOwner().openGroupMove(pages, folder, current);
  }

  /** Reuse the structural assignment dialog for an explicit connector conversion. */
  changeTagAssignment(note: GraphPage, tag: GraphPage, toNoteType: boolean, current: () => boolean): boolean {
    return !this.unloading && this.structuralDropOwner().assign(note, tag, toNoteType ? "note-type" : "tag", true, current);
  }

  /** Remove only YAML tag membership; body tags remain source evidence and are never rewritten here. */
  async unlinkTagMembership(note: GraphPage, tag: GraphPage, current: () => boolean): Promise<boolean> {
    if (this.unloading) return false;
    return this.structuralDropOwner().unlink(note, tag, current);
  }

  private configuredDisplayNameField(): string | null {
    return this.settings.nameFields.split(",").map((field) => field.trim()).find(Boolean) ?? null;
  }

  /**
   * Observe a newly created file's presentation metadata before it is shown in the graph.
   * FileManager completion alone does not mean its changed event has arrived. The established
   * metadata/body observer owns cancellation; no timer grants write authority.
   */
  private async mutateCreatedNodeMetadata(file: TFile, fields: ReadonlySet<string>, mutate: (frontmatter: Record<string, unknown>) => void, canEdit: () => boolean = () => true): Promise<void> {
    const path = file.path;
    await writeRelationshipMetadata(this.app, file, fields, mutate, {
      /** Keep this observer alive through creation while allowing plugin unload to cancel it. */
      own: cancel => { this.relationshipWriteCancels.add(cancel); return () => { this.relationshipWriteCancels.delete(cancel); }; },
      /** A persisted note can still be waiting for its actual MetadataCache observation. */
      pending: () => { new Notice(this.translator("note.savedMetadataPending"), 4000); },
      savedPendingMessage: () => this.translator("note.savedMetadataPending"),
      /** Creation needs the exact physical file, rather than pair authority that does not exist yet. */
      current: () => !this.unloading && canEdit() && file.path === path && this.app.vault.getFileByPath(path) === file,
    });
  }

  /** Apply only explicitly authored creation values after template completion to the retained file.
   * The caller keeps a partial-file receipt if publication fails; this never creates another file. */
  async applyNewNoteCreationMetadata(file: TFile, draft: CreationMetadata, current: () => boolean): Promise<void> {
    if (file.extension !== "md" || !draft.properties.length && draft.noteType === null) return;
    const path = file.path, typeField = this.settings.noteTypeField;
    const captured: CreationMetadata = {noteType: draft.noteType, properties: draft.properties.map(/** Caller drafts cannot change accepted values during a native metadata wait. */ ({field, value}) => ({field,
      value: typeof value === "object" ? [...value] : value}))};
    const fields = new Set(captured.properties.map(/** The existing observation receipt tracks only explicitly affected native fields. */ row => normalizeFieldName(row.field)));
    if (captured.noteType !== null) {fields.add(normalizeFieldName(typeField));fields.add("tags");}
    await this.index.withForegroundPriority(/** Template code has finished before acquiring native mutation priority. */ () =>
      this.mutateCreatedNodeMetadata(file, fields, /** Reauthorize the exact native incarnation inside FileManager's queued callback. */ frontmatter => {
        if (this.unloading || !current() || file.path !== path || this.app.vault.getFileByPath(path) !== file || this.settings.noteTypeField !== typeField)
          throw new Error(this.translator("addRelated.endpointChanged"));
        applyCreationProperties(frontmatter, captured, typeField, this.translator("creation.propertiesInvalid"));
      }));
  }

  /** Persist the display title and await its current body/cache before a relationship selects this file. */
  private async writeCreatedNodeDisplayName(file: TFile, rawDisplayName: string, canEdit?: () => boolean): Promise<string> {
    const displayName = rawDisplayName;
    const configuredField = this.configuredDisplayNameField();
    if (!displayName.trim() || !configuredField || file.extension !== "md") return "";
    this.pruneManagedMetadataWrites();
    this.managedMetadataWrites.set(file.path, Date.now() + 15000);
    await this.mutateCreatedNodeMetadata(file, new Set([normalizeFieldName(configuredField)]), /** Preserve current field spelling and alias order. */ (frontmatter: Record<string, unknown>) => {
      const normalizedConfigured = normalizeFieldName(configuredField);
      const key = Object.keys(frontmatter).find((candidate) => normalizeFieldName(candidate) === normalizedConfigured) ?? configuredField;
      if (normalizedConfigured === "alias" || normalizedConfigured === "aliases") {
        const current = frontmatter[key];
        const aliases = Array.isArray(current)
          ? current.filter((value): value is string => typeof value === "string")
          : typeof current === "string" && current.trim() ? [current] : [];
        if (!aliases.includes(displayName)) frontmatter[key] = [displayName, ...aliases];
      } else {
        frontmatter[key] = displayName;
      }
    }, canEdit);
    return displayName;
  }

  /** Persist an additional alias under either accepted alias field spelling and await its observation. */
  private async writeCreatedNodeAlias(file: TFile, rawAlias: string, canEdit?: () => boolean): Promise<string> {
    const alias = rawAlias.trim();
    if (file.extension !== "md") return "";
    if (!alias) return "";
    this.pruneManagedMetadataWrites();
    this.managedMetadataWrites.set(file.path, Date.now() + 15000);
    await this.mutateCreatedNodeMetadata(file, new Set(["alias", "aliases"]), /** Add the requested alias without erasing existing display aliases. */ (frontmatter: Record<string, unknown>) => {
      const key = Object.keys(frontmatter).find((candidate) => {
        const normalized = normalizeFieldName(candidate);
        return normalized === "alias" || normalized === "aliases";
      }) ?? "aliases";
      const current = frontmatter[key];
      const aliases = Array.isArray(current)
        ? current.filter((value): value is string => typeof value === "string")
        : typeof current === "string" && current.trim() ? [current] : [];
      if (!aliases.includes(alias)) frontmatter[key] = [...aliases, alias];
    }, canEdit);
    return alias;
  }

  /** Complete display-name/alias observation before explicit creation properties. The composer
   * disables filename synthesis so untouched template fields survive; other callers retain their default.
   * A retained partial file uses this same owner once; later relationship retries must not replay it. */
  async finalizeCreatedNoteMetadata(file: TFile, rawName: string, rawAlias: string, synthesizeDisplayName = true, canEdit?: () => boolean): Promise<void> {
    const displayName = synthesizeDisplayName ? await this.writeCreatedNodeDisplayName(file, rawName, canEdit) : "";
    const alias = await this.writeCreatedNodeAlias(file, rawAlias, canEdit);
    if (file.extension === "md" && !displayName && !alias) await this.mutateCreatedNodeMetadata(file, new Set(),
      /** A blank new note still needs its actual cache observation before relationship authority. */ () => {}, canEdit);
  }

  private normalizedWebUrl(raw: string): string | null {
    const value = raw.trim();
    if (!/^https?:\/\//i.test(value)) return null;
    try {
      const parsed = new URL(value);
      return parsed.protocol === "http:" || parsed.protocol === "https:" ? parsed.href : null;
    } catch {
      return null;
    }
  }

  /** Create a related file with validated folder/name and localized feedback. Existing callers
   * retain display-name synthesis; the explicit-property composer keeps filename and metadata independent. */
  async createNewRelatedFileForOrigin(origin: GraphPage, rawName: string, kind: GhostMaterializationKind, rawAlias = "", selectedFolder?: string, templatePath?: string, synthesizeDisplayName = true, canEdit?: () => boolean): Promise<TFile | null> {
    const destination = this.validateNoteFolderPath(selectedFolder ?? this.newRelatedNoteFolder(origin, rawName, kind));
    if (destination.error) throw new Error(destination.error);
    const validation = this.validateRelatedNoteName(rawName, destination.folderPath);
    if (!validation.valid) {
      new Notice(validation.error ?? this.translator("note.validation.enterValid"), 2800);
      return null;
    }
    if (validation.existing) {
      new Notice(this.translator("note.existsNamed", { name: validation.stem }), 2800);
      return null;
    }

    const file = await this.createNewFileInFolder(validation.stem, kind, destination.folderPath, canEdit, templatePath);
    if (!file) return null;
    // Foreign template execution must not hold P0 and preempt navigation or indexing.
    return this.index.withForegroundPriority(async () => {
      try {
        await this.finalizeCreatedNoteMetadata(file, rawName, rawAlias, synthesizeDisplayName, canEdit);
        return file;
      } catch (error) {
        // The file is already durable. Retain its identity for recovery instead of suggesting
        // that the whole create operation can safely be retried with the same filename.
        throw new PartialRelatedFileError(file, error);
      }
    });
  }

  /**
   * Save an additive new-file relationship independently of index readiness. Exact native identities
   * protect the mutation; existing properties and template relationships survive. The committed
   * file may be opened immediately while the ordinary metadata/source lane reconciles the graph.
   */
  async linkNewRelatedFile(origin: GraphPage, semanticRole: RelationshipRole, file: TFile, selectedField: string, rawAlias = "", rawDisplayName = "", recoverMetadata = false, storeOnTarget = false, canEdit: () => boolean = () => true): Promise<{ state: "saved-pending"; page: GraphPage }> {
    const reciprocal = this.settings?.alsoWriteInverseOntology === true;
    const approvedFields = reciprocal ? reciprocalOntologyFields(ontologyConfiguration(this.settings), selectedField, semanticRole) : null;
    await this.fileCreationAutomation.wait(file);
    if (!canEdit() || reciprocal !== (this.settings?.alsoWriteInverseOntology === true)) throw new Error(this.translator("addRelated.endpointChanged"));
    return this.index.withForegroundPriority(async () => {
      if (!canEdit() || this.app.vault.getFileByPath(file.path) !== file) throw new Error(this.translator("addRelated.endpointChanged"));
      // Recovery reuses this exact durable file, completing idempotent presentation writes that
      // may have failed after creation. It never repeats physical file creation.
      if (recoverMetadata) {
        await this.writeCreatedNodeDisplayName(file, rawDisplayName, canEdit);
        await this.writeCreatedNodeAlias(file, rawAlias, canEdit);
      }
      // File creation already supplies the target identity. A semantic pair proof is unnecessary
      // for appending a property, and may be unavailable while unrelated indexing is refreshing.
      const alias = rawAlias.trim();
      const displayName = rawDisplayName.trim() ? rawDisplayName : "";
      const displayField = this.configuredDisplayNameField();
      const normalizedDisplayField = displayField ? normalizeFieldName(displayField) : "";
      const aliases = normalizedDisplayField === "alias" || normalizedDisplayField === "aliases"
        ? [displayName, alias].filter(Boolean)
        : alias ? [alias] : [];
      const target = this.index.insertCreatedFile(file, aliases);
      const originFile = origin.file, originPath = originFile?.path ?? origin.path, targetPath = file.path;
      /** Refuse rename/replacement during FileManager's queued read; unrelated indexing is irrelevant. */
      const current = (): boolean => !this.unloading && canEdit() && file.path === targetPath
        && this.app.vault.getFileByPath(targetPath) === file
        && (!originFile || originFile.path === originPath && this.app.vault.getFileByPath(originPath) === originFile);
      if (!current()) throw new Error(this.translator("addRelated.endpointChanged"));
      if (reciprocal) {
        await this.writeReciprocalRelationship(origin, target, semanticRole, selectedField, storeOnTarget, undefined, false, true, approvedFields, current);
        return {state: "saved-pending", page: this.index.get(targetPath) ?? target};
      }
      const storageFile = storeOnTarget ? eligibleRelationshipOwner(this.app, target)
        : eligibleRelationshipOwner(this.app, origin) ?? eligibleRelationshipOwner(this.app, target);
      if (!storageFile) throw new Error(this.translator("error.relationshipRequiresMarkdownEndpoint"));
      const referenced = storageFile === originFile ? target : origin;
      const field = storageFile === originFile ? selectedField : this.inverseOntologyField(selectedField, semanticRole);
      /** A template/import write must retain the selected physical owner and inverse interpretation. */
      const fieldCurrent = (): boolean => current() && (storageFile === originFile || this.inverseOntologyField(selectedField, semanticRole) === field);
      const reference = this.referenceForPage(referenced, storageFile);
      this.pruneManagedMetadataWrites();
      this.managedMetadataWrites.set(storageFile.path, Date.now() + 15000);
      await this.app.fileManager.processFrontMatter(storageFile,
        /** Native frontmatter is authoritative for this additive write; no index or body proof is needed. */
        (frontmatter: Record<string, unknown>) => {
          if (!fieldCurrent()) throw new Error(this.translator("addRelated.endpointChanged"));
          this.appendRelationshipReference(frontmatter, storageFile, referenced, field, reference, storeOnTarget);
        });
      // A native write already committed before a rename/replacement must never invite another create.
      if (!fieldCurrent()) throw new SavedRelationshipPendingError(this.translator("relation.savedUpdatePending"));
      // Publish the committed declaration while ordinary source reconciliation catches up.
      let page = target;
      try {
        this.index.refreshVisibleHostMetadataPreviews(storageFile.path, undefined,
          referenced.file ? { owner: storageFile, target: referenced.file, field } : undefined);
        const published = this.index.get(targetPath);
        if (published?.file === file) page = published;
      } catch (error) { console.error("K-Plex saved new-file relationship preview refresh failed", error); }
      return { state: "saved-pending", page };
    });
  }

  /** Materialize a related URL node through existing URL/relationship semantics and report localized validation feedback. */
  async createWebLinkRelatedPage(
    origin: GraphPage,
    semanticRole: RelationshipRole,
    rawUrl: string,
    rawAlias: string,
    selectedField: string,
    canEdit?: () => boolean,
  ): Promise<GraphPage | null> {
    return this.index.withForegroundPriority(async () => {
      if (origin.file?.extension !== "md") {
        new Notice(this.translator("notice.webLinkMarkdownOnly"), 2800);
        return null;
      }
      const url = this.normalizedWebUrl(rawUrl);
      if (!url) {
        new Notice(this.translator("notice.invalidWebLink"), 2800);
        return null;
      }
      const alias = rawAlias.trim();
      const provisional: GraphPage = {
        path: url, file: null, name: alias || url, url, isFolder: false, isTag: false, mtime: null,
        neighbours: new Map(), aliases: [], tags: [], noteType: null, primaryStyleTag: null, styleTags: [], maxLabelLength: 0,
      };
      const escapedAlias = alias.replaceAll("\\", "\\\\").replaceAll("[", "\\[").replaceAll("]", "\\]");
      const reference = alias ? `[${escapedAlias}](${url})` : url;
      if (!(await this.index.prepareRelationshipPair(origin.path, provisional.path, provisional))) throw new Error(this.translator("relation.preparingRelationship"));
      const currentOrigin = this.index.get(origin.path);
      if (canEdit?.() === false || currentOrigin?.file !== origin.file) throw new Error(this.translator("relation.preparingRelationship"));
      await this.writeRelationship(origin.file, provisional, selectedField, reference, canEdit);
      const target = this.index.insertUrlPage(url, alias);
      await this.publishSavedRelationship(origin.path, target.path);
      return this.index.get(target.path) ?? target;
    });
  }

  /** Retain an explicitly selected unresolved destination without manufacturing native folders. */
  private placeholderPath(stem: string, folderPath = ""): string {
    // A selected destination is part of the unresolved link; no physical folder or note is created.
    return folderPath ? `${folderPath}/${stem.trim()}` : stem.trim();
  }

  /** Create an unresolved related node without manufacturing a real file; localize its product feedback. */
  async createPlaceholderRelatedPage(
    origin: GraphPage,
    semanticRole: RelationshipRole,
    rawName: string,
    selectedField: string,
    selectedFolder?: string,
    rawAlias = "",
    canEdit?: () => boolean,
  ): Promise<GraphPage | null> {
    return this.index.withForegroundPriority(async () => {
      const destination = selectedFolder === undefined ? null : this.validateNoteFolderPath(selectedFolder);
      if (destination?.error) throw new Error(destination.error);
      const validation = this.validateRelatedNoteName(rawName, destination?.folderPath);
      if (!validation.valid) {
        new Notice(validation.error ?? this.translator("note.validation.enterValid"), 2800);
        return null;
      }
      if (validation.existing) {
        new Notice(this.translator("note.existsNamed", { name: validation.stem }), 2800);
        return null;
      }
      if (origin.file?.extension !== "md") {
        new Notice(this.translator("notice.placeholderNeedsMarkdown"), 2800);
        return null;
      }

      const path = this.placeholderPath(validation.stem, destination?.folderPath);
      const alias = rawAlias.trim() || validation.stem;
      const reference = placeholderReference(this.app, origin.file, path, alias, this.translator("folderPicker.placeholderUnsupported"));
      const existing = this.index.get(path);
      if (existing) {
        const result = await this.createRelationToPage(origin, semanticRole, existing, selectedField, reference, false, false, canEdit);
        return result.state === "saved-published" ? result.page : null;
      }

      // Write the unresolved wiki link first. Only publish the virtual page after the vault write
      // succeeds, so a failed frontmatter edit cannot leave a detached placeholder in the live graph.
      const provisional: GraphPage = {
        path, file: null, name: validation.stem, url: null, isFolder: false, isTag: false, mtime: null,
        neighbours: new Map(), aliases: [], tags: [], noteType: null, primaryStyleTag: null,
        styleTags: [], maxLabelLength: 0,
      };
      if (!(await this.index.prepareRelationshipPair(origin.path, provisional.path, provisional))) throw new Error(this.translator("relation.preparingRelationship"));
      const currentOrigin = this.index.get(origin.path);
      if (canEdit?.() === false || currentOrigin?.file !== origin.file) throw new Error(this.translator("relation.preparingRelationship"));
      await this.writeRelationship(origin.file, provisional, selectedField, reference, canEdit);
      const target = this.index.insertVirtualPage(path);
      await this.publishSavedRelationship(origin.path, target.path);
      return this.index.get(target.path) ?? target;
    });
  }

  /** Capture device/surface availability without modifying the remembered destination. */
  private createdNoteContext(hostLeaf?: WorkspaceLeaf): CreatedNoteContext {
    return {sidepanel: hostLeaf?.view.getViewType() === KPLEX_SIDEPANEL_VIEW_TYPE,
      desktop: readObsidianPresentationEnvironment(hostLeaf?.view.containerEl.ownerDocument.defaultView ?? undefined).device === "desktop"};
  }

  /** Supply the operation's After saving preference without persisting dialog/context fallbacks. */
  createdNoteCompletionControl(hostLeaf?: WorkspaceLeaf, options: Readonly<{another?: boolean; editable?: boolean; follow?: boolean; operation?: "create" | "link" | "periodic"}> = {}): CreatedNoteCompletionControl {
    const context = {...this.createdNoteContext(hostLeaf), another: options.another !== false, editable: options.editable !== false,
      follow: options.follow !== false}, choices = creationAfterSavingActions(context);
    const key = options.operation === "periodic" ? "periodicNoteAfterSaving" : options.operation === "link" ? "linkAfterSaving" : "newNodeAfterSaving";
    const preference = sanitizeCreationAfterSaving(this.settings[key] ?? this.settings.newNodeAfterSaving, this.settings.editNewNodeAfterCreate);
    return {choices, value: effectiveCreationAfterSaving(preference, context),
      onChange: /** Persist an actual offered selection through the serialized settings writer. */ value => {
        if (this.unloading || !choices.includes(value) || this.settings[key] === value) return;
        this.settings[key] = value;
        void this.saveSettings(false, false);
      }};
  }

  /** Canvas and created-note tabs share the invoking group, or the most recent main group for a sidebar. */
  private createTabInPlexGroup(hostLeaf?: WorkspaceLeaf): WorkspaceLeaf {
    const workspace = this.app.workspace;
    const anchor = hostLeaf && hostLeaf.view.getViewType() !== KPLEX_SIDEPANEL_VIEW_TYPE
      ? hostLeaf : workspace.getMostRecentLeaf(workspace.rootSplit);
    let leaf: WorkspaceLeaf;
    if (anchor) {
      let count = 0;
      workspace.iterateAllLeaves(/** Count native siblings without inspecting or activating their views. */ candidate => {if (candidate.parent === anchor.parent) count++;});
      leaf = workspace.createLeafInParent(anchor.parent, count);
    } else leaf = workspace.getLeaf("tab");
    return leaf;
  }

  /** Open a new native tab in the invoking Plex group, or the most recent main group for a sidebar. */
  private async openCreatedNoteInTab(file: TFile, hostLeaf?: WorkspaceLeaf): Promise<void> {
    const workspace = this.app.workspace, leaf = this.createTabInPlexGroup(hostLeaf);
    this.lastDocumentLeaf = leaf;
    await leaf.openFile(file, {active: true});
    await workspace.revealLeaf(leaf);
  }

  /** Calendar, symbolic pins and placeholders share the native template/automation owner. */
  private async createDailyNoteFile(path: string, current: () => boolean, time = Date.now()): Promise<TFile | null> {
    return this.createFileWithAutomation(() => createConfiguredDailyNote(this.app, path, current, time));
  }

  /** Allow a template's saved opening properties to reach MetadataCache before normal navigation.
   * The native opener and installed view providers retain mode selection. */
  private async waitForCreatedOpeningMetadata(file: TFile, current: () => boolean): Promise<void> {
    // Bound the one-shot read and property comparison. Large or unreadable files use native open.
    const {mtime, size} = file.stat;
    if (size > 1024 * 1024) return;
    const cache = this.app.metadataCache;
    const sameRevision = (): boolean => current() && file.stat.mtime === mtime && file.stat.size === size;
    let saved: Record<string, unknown>;
    try {
      const yaml = getFrontMatterInfo(await this.app.vault.read(file));
      const parsed: unknown = yaml.exists ? parseYaml(yaml.frontmatter) : null;
      saved = parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed as Record<string, unknown> : {};
    } catch {return;}
    /** The host adds position to its cached frontmatter. Compare all authored properties. */
    const ready = (): boolean => {
      const observed = cache.getFileCache(file)?.frontmatter ?? {};
      const fields = new Set([...Object.keys(saved), ...Object.keys(observed)].filter(key => key !== "position").map(normalizeFieldName));
      return relationshipMetadataPayload(saved, fields) === relationshipMetadataPayload(observed, fields);
    };
    try {if (!sameRevision() || ready()) return;} catch {return;}
    await new Promise<void>(resolve => {
      const finish = (): void => {
        cache.offref(change);
        window.clearTimeout(timer);
        this.createdEditorWaits.delete(timer);
        resolve();
      };
      const check = (): void => {try {if (!sameRevision() || ready()) finish();} catch {finish();}};
      const change = cache.on("changed", changed => {if (changed === file) check();});
      const timer = window.setTimeout(finish, 3000);
      this.createdEditorWaits.set(timer, finish);
      check();
    });
  }

  /** Yield only while an explicit editor request waits for its committed scene; unload settles every wait. */
  private waitForCreatedEditor(): Promise<void> {
    return new Promise(/** Retain one bounded main-window timer until it fires or plugin unloads. */ resolve => {
      const timer = window.setTimeout(/** Completed waits release their owning plugin reference. */ () => {this.createdEditorWaits.delete(timer); resolve();}, 50);
      this.createdEditorWaits.set(timer, resolve);
    });
  }

  /** Open a saved file using the exact invocation; editor readiness probes never replay an accepted action. */
  async openCreatedNote(page: GraphPage, hostLeaf: WorkspaceLeaf | undefined, destination: CreatedNoteDestination,
    stillValid: () => boolean = () => true): Promise<void> {
    const file = page.file;
    const hostView = hostLeaf?.view;
    const ownerDocument = hostView?.containerEl.ownerDocument;
    let editorCenter: KplexDocumentSession | null = null, arrived = false;
    const initialCenter = hostLeaf ? this.documentSession(hostLeaf)?.centerPath : null;
    /** Replacements, migrations and deliberate later navigation never inherit the creation operation. */
    const current = (): boolean => {
      if (this.unloading || !stillValid() || !file || this.app.vault.getFileByPath(file.path) !== file
        || hostLeaf && (hostLeaf.view !== hostView || hostLeaf.view.containerEl.ownerDocument !== ownerDocument || this.documentSession(hostLeaf) === null)) return false;
      if (!editorCenter) return true;
      if (editorCenter.centerPath === file.path) {arrived = true; return true;}
      return !arrived && editorCenter.centerPath === initialCenter;
    };
    if (!current() || !file) return;
    const target = effectiveCreatedNoteDestination(destination, this.createdNoteContext(hostLeaf));
    if (target === "none") return;
    if (target === "tab") return this.openCreatedNoteInTab(file, hostLeaf);
    if (target === "window") return this.openFileInPopout(file);
    if (target === "sidecar") {
      if (hostLeaf) await this.openSidecar(hostLeaf, page);
      else await this.openCreatedNoteInTab(file);
      if (current() && hostLeaf) this.focusAssociatedEditor(hostLeaf);
      return;
    }
    if (!hostLeaf) return;
    // A durable new file is available independently of semantic relationship reconciliation.
    if (this.index.get(file.path)?.file !== file) this.index.insertCreatedFile(file);
    editorCenter = this.documentSession(hostLeaf);
    this.notifyNavigation(file.path, hostLeaf, true);
    const deadline = Date.now() + 10_000;
    while (current()) {
      const owner = [...this.actionSurfaceHosts].find(/** Never borrow another canvas's editor capability. */ ([, value]) => value.leaf === hostLeaf);
      const displayed = owner ? this.actionManager.readSnapshot(owner[0])?.centerOccurrence : null;
      const reference = actionNodeRef({...page, path: file.path, file});
      if (owner && displayed?.node.path === file.path && displayed.node.identity === reference.identity && displayed.node.fileIdentity === reference.fileIdentity) {
        const request = this.actionManager.prepare({id: "editor.expand", source: "internal", surfaceId: owner[0],
          target: {kind: "explicit", node: reference, occurrenceId: displayed.occurrenceId}, args: {maximize: target === "editor-maximized"}});
        if (request.state === "accepted") {
          const outcome = await request.run();
          if (current() && outcome.status === "unavailable") new Notice(translateActionText(this.translator, outcome.reasonKey));
          return;
        }
      }
      if (Date.now() >= deadline) {new Notice(this.translator("actions.target-unavailable")); return;}
      await this.waitForCreatedEditor();
    }
  }

  /** Apply explicit creation navigation only while its originating invocation remains current. */
  async finishNewRelatedNode(
    page: GraphPage,
    hostLeaf: WorkspaceLeaf | undefined,
    openForEditing: boolean | CreationAfterSavingAction,
    stillValid: () => boolean = () => true,
  ): Promise<void> {
    if (this.unloading || !stillValid()) return;
    if (openForEditing === "return" || openForEditing === "another") return;
    const file = page.file;
    if (file && this.createdNotesAwaitingMetadata.has(file)) {
      const path = file.path;
      const current = (): boolean => !this.unloading && stillValid() && file.path === path && this.app.vault.getFileByPath(path) === file;
      if (!current()) return;
      await this.waitForCreatedOpeningMetadata(file, current);
      if (!current()) return;
      this.createdNotesAwaitingMetadata.delete(file);
    }
    if (typeof openForEditing !== "boolean") {
      const action = openForEditing;
      if (hostLeaf && (action === "follow" || action === "sidecar")) this.notifyNavigation(page.path, hostLeaf, true);
      if (action === "follow" || !page.file) return;
      await this.openCreatedNote(page, hostLeaf, action, stillValid);
      return;
    }
    if (hostLeaf) this.notifyNavigation(page.path, hostLeaf);
    if (!openForEditing || !page.file) return;
    const host = hostLeaf && this.documentSession(hostLeaf) && hostLeaf.view.getViewType() !== KPLEX_SIDEPANEL_VIEW_TYPE ? hostLeaf : null;
    if (host) {
      if (!stillValid()) return;
      await this.openMarkdownInSidecar(host, page.file, 0, true);
      if (!this.unloading && stillValid()) this.focusAssociatedEditor(host);
      return;
    }
    await this.openInDocumentLeaf(page.file, hostLeaf);
  }

  /** List permissible real-file locations for materializing a ghost, with localized display labels independent of physical paths. */
  private ghostCreationLocations(page: GraphPage, stem: string): GhostMaterializationLocation[] {
    const normalizedGhostPath = normalizePath(page.path);
    const explicitFolderSeparator = normalizedGhostPath.lastIndexOf("/");
    if (explicitFolderSeparator > 0) {
      const explicitFolder = normalizedGhostPath.slice(0, explicitFolderSeparator);
      return [{ folderPath: explicitFolder, label: explicitFolder }];
    }

    const proposedName = `${stem}.md`;
    const folders = new Set<string>();
    for (const parent of this.index.semanticParentPages(page)) {
      if (parent.url || parent.isTag || parent.isFolder) continue;
      const sourcePath = parent.file?.path ?? parent.path;
      if (!sourcePath) continue;
      const configuredParent = this.app.fileManager.getNewFileParent(sourcePath, proposedName);
      folders.add(configuredParent.path === "/" ? "" : normalizePath(configuredParent.path));
    }

    if (folders.size === 0) {
      const fallbackSource = this.settings.lastActivePath || "";
      const configuredParent = this.app.fileManager.getNewFileParent(fallbackSource, proposedName);
      folders.add(configuredParent.path === "/" ? "" : normalizePath(configuredParent.path));
    }

    return [...folders].sort((a, b) => a.localeCompare(b)).map((folderPath) => ({
      folderPath,
      label: folderPath || this.translator("common.vaultRoot"),
    }));
  }

  /** Validate a destination, retain accepted reference/file writes, and promote coordinates before opening only the still-current invocation. */
  private async materializeGhostPage(
    page: GraphPage,
    stem: string,
    kind: GhostMaterializationKind,
    folderPath: string,
    rawDisplayName = page.name,
    retainedFile?: TFile,
    continuation: { relocation?: PlaceholderRelocation } = {},
    current: () => boolean = () => true,
    preserveCenter = false,
    hostLeaf?: WorkspaceLeaf,
    templatePath?: string,
    afterSaving: CreationAfterSavingAction = "return",
    dailyDate?: string,
  ): Promise<boolean> {
    const retainedPlan = retainedFile ? continuation.relocation : undefined;
    const oldPath = retainedPlan?.oldPath ?? page.path;
    const destination = this.validateNoteFolderPath(folderPath);
    if (destination.error) throw new Error(destination.error);
    const originalFolder = oldPath.includes("/") ? oldPath.slice(0, oldPath.lastIndexOf("/")) : null;
    const relocates = originalFolder !== null && originalFolder !== destination.folderPath;
    const changed = this.translator("ghost.relocationChanged");
    // A pathful link cannot follow an in-memory endpoint remap. Approve exact native occurrences
    // before creation; the shared literal grammar refuses destinations it cannot represent.
    const sources = retainedPlan ? retainedPlan.sources.map(/** A retry keeps the exact originally approved source identities. */ source => source.file)
      : relocates ? this.referencingMarkdownFiles(page) : [];
    const relocation = retainedPlan ?? (relocates ? await capturePlaceholderRelocation(this.app, oldPath, sources, changed) : null);
    if (relocation) continuation.relocation = relocation;
    if (!current() && !retainedFile) return false;
    const referenceHost = relocation?.sources[0]?.file ?? retainedFile;
    if (relocates && !referenceHost) throw new Error(changed);
    if (relocates && referenceHost) placeholderReference(this.app, referenceHost,
      `${destination.folderPath ? destination.folderPath + "/" : ""}${stem}`, stem, this.translator("folderPicker.placeholderUnsupported"));
    if (relocation) assertPlaceholderRelocationTarget(relocation,
      `${destination.folderPath ? destination.folderPath + "/" : ""}${stem}${kind === "excalidraw" ? ".excalidraw.md" : ".md"}`,
      this.translator("ghost.relocationUnsupported"));
    if (this.unloading || retainedFile && this.app.vault.getFileByPath(retainedFile.path) !== retainedFile) throw new Error(changed);
    if (retainedFile && (retainedFile.parent?.path === "/" ? "" : retainedFile.parent?.path) !== destination.folderPath) throw new Error(changed);
    const day = dailyDate ? calendarDay(dailyDate) : null;
    const file = retainedFile ?? (day ? await this.createDailyNoteFile(`${destination.folderPath ? destination.folderPath + "/" : ""}${stem}.md`, current, day.getTime())
      : await this.createNewFileInFolder(stem, kind, destination.folderPath, current, templatePath));
    if (!file) return false;
    try {
      await this.waitForCreatedFileAutomation(file);
      if ((file.parent?.path === "/" ? "" : file.parent?.path) !== destination.folderPath) throw new Error(changed);
      if (relocation) await applyPlaceholderRelocation(this.app, relocation, file, /** Native replacement identities never inherit a dismissed placeholder's write authority. */ () => !this.unloading
        && !this.app.metadataCache.getFirstLinkpathDest(oldPath, sources[0]?.path ?? ""), changed);
      await this.writeCreatedNodeDisplayName(file, rawDisplayName, current);
      if (!dailyDate) await this.rememberNewNodeDefaultType(kind);
      const target = relocation?.target;
      if (target && (target.file !== file || file.path !== target.path || this.app.vault.getFileByPath(target.path) !== file)) throw new Error(changed);
      const wasCenter = (hostLeaf ? this.documentSession(hostLeaf)?.centerPath : this.settings.lastActivePath) === oldPath;
      if (!this.index.materializeFile(oldPath, file)) throw new Error(changed);
      const navigationChanged = this.remapNavigationPaths(oldPath, file.path);
      // Another Plex may own lastActivePath. In-place creation must never broadcast its new
      // center to unrelated surfaces; each mounted App follows its own canonical identity remap.
      if (!preserveCenter && wasCenter && current() && hostLeaf) this.notifyNavigation(file.path, hostLeaf);
      if (navigationChanged) await this.saveSettings(false, false);
      // Return promotes the endpoint and saved references without opening a document.
      // Explicit after-saving choices own any subsequent native opening or editor navigation.
      if (current() && afterSaving !== "return" && afterSaving !== "another") await this.finishNewRelatedNode({...page, path: file.path, file}, hostLeaf, afterSaving, current);
      return true;
    } catch (error) { throw error instanceof PartialRelatedFileError ? error : new PartialRelatedFileError(file, error); }
  }

  /** Materialize the requested ghost note through the existing vault/index workflow and localize user-visible validation and failures. */
  async createGhostNote(page: GraphPage, chooseFolder = false, preserveCenter = false, hostLeaf?: WorkspaceLeaf): Promise<void> {
    if (this.isCanvasReadOnly(hostLeaf)) {new Notice(this.translator("vaultPolicy.writeBlocked")); return;}
    const session = this.documentSession(hostLeaf), hostView = hostLeaf?.view;
    const canEdit = this.captureCanvasEdit(hostLeaf);
    if (hostLeaf && !session) return;
    /** Accepted native writes may finish, but a retired surface cannot navigate a replacement view. */
    const ownerCurrent = (): boolean => !this.unloading && canEdit() && (!hostLeaf || this.documentSession(hostLeaf) === session && hostLeaf.view === hostView);
    if (page.file) {
      await this.openInDocumentLeaf(page.file, hostLeaf);
      return;
    }
    if (page.url || page.isFolder || page.isTag) return;

    const rawLeafName = page.path.split("/").pop() ?? page.name;
    const validation = this.validateRelatedNoteName(rawLeafName, "");
    if (!validation.valid) {
      new Notice(validation.error ?? this.translator("notice.placeholderInvalidName"), 3000);
      return;
    }
    const locations = this.ghostCreationLocations(page, validation.stem);
    if (!chooseFolder && locations.length === 1) {
      const existing = this.validateRelatedNoteName(rawLeafName, locations[0].folderPath).existing;
      if (existing) { if (!preserveCenter) await this.openInDocumentLeaf(existing, hostLeaf); return; }
    }
    const excalidrawAvailable = this.isExcalidrawAvailable();
    const defaultKind: GhostMaterializationKind = this.settings.newNodeDefaultType === "excalidraw" && excalidrawAvailable
      ? "excalidraw"
      : "markdown";

    const continuation: { relocation?: PlaceholderRelocation } = {};
    const dailySettings = readDailyPinSettings(this.app), daily = dailyNoteCreationTarget(this.app, page.path, dailySettings);
    const dailyFolder = daily ? daily.path.slice(0, Math.max(0, daily.path.lastIndexOf("/"))) : "";
    new MaterializeGhostModal(
      this.app,
      validation.stem,
      locations,
      excalidrawAvailable,
      defaultKind,
      (kind, folderPath, retainedFile, current, templatePath, afterSaving) => this.materializeGhostPage(page, validation.stem, kind, folderPath, rawLeafName, retainedFile, continuation,
        /** Combine the modal's submit lease with this exact native owner. */ () => (!current || current()) && ownerCurrent(), preserveCenter, hostLeaf, templatePath, afterSaving),
      chooseFolder,
      this.creationTemplateOptions(),
      this.createdNoteCompletionControl(hostLeaf, {another: false, follow: false}),
      daily && dailySettings ? {path: daily.path, create: (retainedFile, current, afterSaving) => {
        const valid = (): boolean => current() && ownerCurrent() && dailyNotesSettingsCurrent(this.app, dailySettings)
          && dailyNoteCreationTarget(this.app, page.path)?.path === daily.path;
        if (!valid()) return Promise.resolve(false);
        const name = daily.path.slice(daily.path.lastIndexOf("/") + 1, -3);
        return this.materializeGhostPage(page, name, "markdown", dailyFolder ?? "", rawLeafName, retainedFile, continuation,
          valid, preserveCenter, hostLeaf, undefined, afterSaving, daily.date);
      }} : undefined,
      this.creationTypeTabControl(),
    ).open();
  }

}
