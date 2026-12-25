/**
 * Reuse the actual production appearance/settings methods in finite Node and Chromium host
 * fixtures. This only extracts TypeScript source; it never implements persistence or ownership.
 * Installed-types/build and exact native lanes still validate the complete plugin lifecycle.
 */
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import ts from "typescript";

/** Preserve original method bodies, including queue/await fences, while callers supply explicit host facts. */
export function styleSettingsHostSource(root) {
  const source = ts.createSourceFile("main.ts", readFileSync(new URL("src/main.ts", root), "utf8"), ts.ScriptTarget.Latest, true);
  const names = new Set(["creationTypeTabControl", "validateRelatedNoteName", "validateNoteFolderPath", "newRelatedNoteFolder", "allOntologyFields", "rememberRelationshipOntology", "openAddToOntologyModal", "readSavedPins", "stopPeriodicPinTimer", "refreshPeriodicPins", "setContentVisibility", "updateStyleSettings", "saveSettings", "enqueueSettingsWrite", "settingsSnapshotForPersistence", "persistSettingsSnapshot", "setGraphLenses", "readPortableSharingState", "previewPortableSharing", "importPortableSharing",
    "registerLinkedNodeFeedback", "captureLinkedNodeFeedback", "initialGenericRelationshipSelection", "rememberGenericRelationshipOntology", "captureAppearanceOwner", "isAppearanceOwnerCurrent", "subscribeAppearanceThemes", "bindAppearanceEditor", "appearanceThemeNames", "updateAppearanceThemes", "showAppearanceMigrationNotification",
    "createAppearanceTheme", "resetAppearanceThemeColors", "importLegacyAppearance", "settingsForWrite", "writeSettingsSnapshot", "updateOntologyField", "updateOntologyConfiguration", "editOntologyConfiguration", "assignFieldToOntology", "ontologyFieldsForRole", "ontologyRoleForField", "inverseOntologyField", "inverseRelationshipRole", "defaultOntologyField", "refreshSavedSettings",
    "initializeSettingsReconciliation", "onExternalSettingsChange", "queueExternalSettingsAdoption", "reportExternalSettingsFailure", "installExternalSettings", "updateActionPreferences", "receivedSettingsOwner", "receivedSettingsRevision", "updateCanvasViewSetting", "readCanvasViewConfiguration", "updateCanvasViewConfiguration", "resetCanvasViewConfiguration", "migrateCanvasViewConfiguration", "commitCanvasViewConfiguration", "editOntologyConfigurationBatch"]);
  const methods = [];
  /** The owning class keeps one definition for every requested method; a missing seam is an explicit failure. */
  const visit = node => {
    if (ts.isMethodDeclaration(node) && names.has(node.name.getText(source))) methods.push(node.getText(source));
    ts.forEachChild(node, visit);
  };
  visit(source); assert.equal(methods.length, names.size);
  return `export {TextSettingDraft} from "./src/ui/components/textSettingDraft";
    export * from './src/adapters/obsidian/tagNoteType';
    export {applyCreationProperties} from './src/adapters/obsidian/creationProperties';
    export {NodePropertyTextMeasurement} from './src/ui/plexViews/NodePropertyTextMeasurement';
    export {useNodePropertyMeasurement} from './src/ui/plexViews/useNodePropertyMeasurement';
    export {nodeSize} from './src/ui/plexViews/measurement';
    export {nodePropertyReader} from './src/adapters/obsidian/nodeProperties';
    export {buildScene} from './src/ui/plexViews/classic/layout';
    export {prepareViewScene,plexViewRead} from './src/ui/plexViews/prepareScene';
    export {mindMapViewDefinition} from './src/core/plex/views/mindmap/definition';
    export {wuXingViewDefinition} from './src/core/plex/views/wuxing/definition';
    export {ThoughtNode} from './src/ui/ThoughtNode';
    export {NodePropertyCaption} from './src/ui/NodePropertyCaption';
    export {NoteTypeModal} from './src/ui/NoteTypeModal';export {NoteTypeReviewModal} from './src/ui/NoteTypeReviewModal';export {NodeDetailsFields} from './src/ui/NodeDetailsFields';export * from './src/core/plex/nodeProperties';
    export {NewRelatedNoteModal} from './src/ui/NewRelatedNoteModal';export {TagNameSuggest} from './src/ui/TagNameSuggest';
    export {CreateFolderNoteModal} from './src/ui/CreateFolderNoteModal';
    export {MaterializeGhostModal} from './src/ui/MaterializeGhostModal';
    export {DrawingTemplateSelect} from './src/ui/features/DrawingTemplateSelect';
    export {PartialRelatedFileError} from './src/adapters/obsidian/relatedFileOutcome';
    export {MoveNodeModal} from './src/ui/MoveNodeModal';
    export {RenameNoteModal} from './src/ui/RenameNoteModal';
    export {CreatePeriodicNoteModal} from './src/ui/CreatePeriodicNoteModal';
    export {ReverseRelationshipModal} from './src/ui/ReverseRelationshipModal';
    export {ExternalFileImportBatchModal} from './src/ui/ExternalFileImportBatchModal';
    export {SelectedOntologyEditor} from './src/ui/SelectedOntologyEditor';
    export {TFile,TFolder} from 'obsidian';
    export {OntologyFieldControl} from "./src/ui/OntologyFieldControl";
    import {SavedSettingsRefresh} from "./src/adapters/obsidian/savedSettingsRefresh";
    import {nodePropertyType,nodePropertyRows,validNodeProperties} from './src/core/plex/nodeProperties';
    import {contentVisibilityPatch} from "./src/core/plex/contentVisibility";
    import {ATTACHMENT_VISIBILITY_KEYS,reconcileAttachmentVisibility} from './src/core/plex/attachmentVisibility';
    export * from './src/core/plex/attachmentVisibility';
    import {isPeriodicPin} from './src/core/plex/savedPins';
    import {resolveSavedPins} from './src/core/plex/periodicPins';
    import {createPeriodicPinRuntime} from './src/adapters/obsidian/periodicPins';
    import * as appearanceThemes from "./src/core/plex/appearanceThemes";
    import {DEFAULT_SETTINGS,importExcaliBrainGraphSettings,migrateAndMergeSettings} from "./src/settings";
    import {SettingsReconciliation} from "./src/adapters/obsidian/settingsReconciliation";
    import {assertExternalSettingsRecord} from "./src/adapters/obsidian/settingsInput";
    import {readObsidianPresentationEnvironment} from "./src/adapters/obsidian/presentationEnvironment";
    import {migrateActionPreferences,sanitizeActionPreferences,compileActionBindings} from "./src/core/plex/actionPreferences";
    import {Notice,normalizePath} from "obsidian";
    import {builtInCanvasViewSettings} from './src/ui/plexViews/settingsContributions';
    import {editViewConfigurationAt,migrateViewConfiguration,readViewConfiguration,readViewConfigurationAt,resetViewConfiguration,viewConfigurationOwnerDomains,viewConfigurationUpdateDomain} from './src/core/plex/views/configuration';
    import {facetLibrary} from './src/core/plex/views/facets/configuration';
    import {applyPortableImport,PortableSharingCapacityError} from './src/core/plex/sharing/transfer';
    import {configurationJson} from './src/core/plex/views/configurationValues';
    import {editOntologyDescriptions,ontologyDescription} from './src/core/contracts/ontologyReadModel';
    import {prepareOntologyBatch} from './src/core/contracts/ontologyBatch';
    import {ontologyConfiguration,assignOntologyField,applyOntologyEdit,ontologyEndpointState,editOntologyEntries,ONTOLOGY_GROUPS,ONTOLOGY_ROLE_GROUP} from './src/core/contracts/ontologyConfiguration';
    import {sanitizeGenericRelationshipSelection} from './src/core/plex/relationshipMemory';
    export * from './src/core/contracts/ontologyConfiguration';
    export {OntologyUsageModal} from './src/ui/OntologyUsageModal';
    export {OntologyManagerModal} from './src/ui/OntologyManagerModal';
    import {AddToOntologyModal} from './src/ui/AddToOntologyModal';
    export {AddToOntologyModal};
    import {normalizeFieldName} from './src/core/contracts/fieldName';
    import {NotificationModal} from "./src/ui/NotificationModal";
    import {mergeGraphLensDefinitions} from "./src/lens/GraphLens";
    import {requireNamedColor} from "./src/core/plex/colorEditing";
    import {appearanceColorReferences,STYLE_SETTINGS_KEYS} from "./src/core/contracts/appearance";
    import {cyclicSemanticColorSlots,migrateColorPreferences} from "./src/core/plex/colorPreferences";
    import {captureSettingsPolicy,classifySettingsChange,isStyleOnlySettingsChange} from "./src/core/graph/settingsPolicy";
    export class StyleSettingsHost {linkedNodeFeedback = new Map();actionDialogs = new Map();periodicPinTimer=null;periodicPinSignature=null;periodicPinRuntime=null; ${methods.join("\n")}}`;
}
