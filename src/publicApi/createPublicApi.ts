/** Obsidian composition of the versioned trusted API. Existing plugin/index/settings/session
 * owners supply narrow capabilities; this factory starts no indexing, reads no source and opens
 * no transport. Disposal releases every host closure before the plugin tears down its index. */
import type KplexPlugin from '../main';
import {PublicApi} from '../application/PublicApi';
import {PublicCanvasRegistry} from '../application/PublicCanvasRegistry';
import {PublicApiConfiguration} from '../application/PublicApiConfiguration';
import {PublicApiError, PUBLIC_API_LIMITS, type PublicApiRevision} from '../application/publicApiContracts';
import {createPublicApiGraphql} from '../adapters/obsidian/publicApiGraphql';
import {createPublicGraphRead} from '../adapters/obsidian/publicApiGraph';
import {ontologyConfiguration, ONTOLOGY_GROUPS} from '../core/contracts/ontologyConfiguration';
import {ontologyReadModel} from '../core/contracts/ontologyReadModel';
import {exportLensPackage} from '../core/plex/sharing/transfer';
import {LENS_AUTHORING_CONTEXT} from '../core/plex/sharing/authoring';
import {isFacetPreset} from '../core/plex/views/facets/validation';
import {viewConfigurationUpdateDomain} from '../core/plex/views/configuration';
import {facetPortablePackage} from '../ui/plexViews/facets/facetSharing';
import {completeConfiguredOntology} from './ontologyCompletion';
import {ontologyCompletionConfiguration} from '../editor/ontologyCompletionConfiguration';
import {getFrontMatterInfo,parseYaml} from 'obsidian';
import {createOntologyOccurrenceInspector} from '../adapters/obsidian/ontologyOccurrences';
import {markdownBuffersMatchSaved} from '../adapters/obsidian/embeddedMarkdownLeaf';
import {sourceRepositoryRuntime} from '../index/SourceRepository';
import {PublicApiOntologyConfiguration} from '../application/PublicApiOntologyConfiguration';
import {PublicApiSettingsConfiguration} from '../application/PublicApiSettingsConfiguration';
import {CONFIGURATION_ROOTS, requireWritableConfiguration} from '../application/configurationEdits';
import {savedPinEntries} from '../core/plex/savedPins';
import {savedPinPresentation} from '../ui/savedPinPresentation';
import type {OntologyUsagePager} from '../adapters/obsidian/ontologyUsagePager';

export type KplexPublicApi=Readonly<{version:1;versions:readonly number[];v1:PublicApi}>;
export type PublicApiOwner=Readonly<{api:KplexPublicApi;canvases:PublicCanvasRegistry;revisions:()=>PublicApiRevision;configurationSubmitted:()=>void;dispose:()=>void}>;
type StatusFacts=Readonly<{phase:string;upToDate:boolean;indexedFiles:number;totalFiles:number|null}>;

/** Use immutable owner identities plus submitted-write epochs as an opaque observation token.
 * Legacy same-reference mutations retire offers at submission without hashing settings or
 * retaining another snapshot. Ordinary reads compare only this fixed set of owned roots. */
function configurationRevision(plugin:KplexPlugin):(submitted?:boolean)=>number {
  let previous:readonly unknown[]=[],revision=0;
  return /** Incoming receipts replace roots; a submitted write also fences imperative compatibility writers. */ (submitted=false)=>{
    const settings=plugin.settings,completion=ontologyCompletionConfiguration(settings),roots:readonly unknown[]=[settings,settings.hierarchy,...ONTOLOGY_GROUPS.map(
      /** Fixed-size role metadata captures compatibility writers that replace a list in its existing root. */ group=>settings.hierarchy[group]),
      settings.ontologyDescriptions,settings.graphLenses,settings.canvasViewSettings,settings.colorPreferences,settings.colorPreferences.palette,
      completion.enabled,completion.midSentenceTrigger,...Object.values(completion.triggers),settings.primaryTagField,
      ...CONFIGURATION_ROOTS.map(key=>settings[key]),settings.periodicPinSettings];
    if(submitted||roots.length!==previous.length||roots.some(/** Constant-size reference comparison performs no dictionary traversal. */ (value,index)=>value!==previous[index])){previous=roots;revision++;}
    return revision;
  };
}

/** Install one API lifetime after settings load, independently of graph admission/hydration. */
export function createPublicApi(plugin:KplexPlugin,current:()=>boolean,status:()=>StatusFacts):PublicApiOwner {
  const lifetime=typeof window.crypto?.randomUUID==='function'?window.crypto.randomUUID():`${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
  const canvases=new PublicCanvasRegistry(lifetime),revision=configurationRevision(plugin),transport=createPublicApiGraphql();
  let active=true;
  /** Pending native writes retain the existing queue's acceptance boundary, never an API-owned writer. */
  const alive=()=>active&&current();
  /** Revisions are existing scalar/immutable-owner observations, independent of graph readiness. */
  const revisions=():PublicApiRevision=>({semantic:plugin.index.getSemanticRevision(),source:plugin.getIndexSourceRevision(),configuration:revision()});
  const runtime=sourceRepositoryRuntime();
  let usage:OntologyUsagePager|undefined,inspection:ReturnType<typeof createOntologyOccurrenceInspector>|undefined;
  const ontologyEdits=new PublicApiOntologyConfiguration({sessionId:lifetime,current:alive,now:()=>Date.now(),revision,
    read:/** Keep the existing settings owner private; the reviewed owner captures only ontology domains. */ ()=>plugin.settings,
    capture:/** Incoming epochs and local submitted revisions reject remote/local A-to-B-to-A reviews. */ ()=>{
      const hierarchy=plugin.receivedSettingsOwner('hierarchy'),descriptions=plugin.receivedSettingsOwner('ontologyDescriptions'),opening=revision();
      return ()=>alive()&&hierarchy()&&descriptions()&&revision()===opening;
    },
    save:/** The existing serialized writer rechecks accepted endpoints after incoming reconciliation. */ (edits,expected,current)=>plugin.editOntologyConfigurationBatch(edits,expected,current),
  });
  const configuration=new PublicApiConfiguration({sessionId:lifetime,current:alive,now:()=>Date.now(),revision,
    read:/** The canonical sharing owner returns only its finite configuration domains. */ ()=>plugin.readPortableSharingState(),
    preview:/** Capacity/palette/future-schema validation is identical to the existing native importer. */ plan=>{plugin.previewPortableSharing(plan);},
    save:/** No data.json edit, automatic lens activation or new settings queue is introduced. */ (plan,guard)=>plugin.importPortableSharing(plan,guard),
    capture:/** Remote A-to-B-to-A and theme activation cannot revive a preview made by an older owner. */ plan=>{
      const appearance=plugin.captureAppearanceOwner(),guards:Array<()=>boolean>=[];
      if(plan.package.kind==='facets'){
        const definition=plugin.viewSettingsRegistry.definition('wuxing');
        if(!definition)throw new PublicApiError('UNAVAILABLE','Facets configuration is unavailable.');
        guards.push(plugin.receivedSettingsOwner(viewConfigurationUpdateDomain(definition,{field:'presets',path:[plan.choices.targetId]})));
      }
      if(plan.package.kind==='lens'||plan.choices.lensIds.length)guards.push(plugin.receivedSettingsOwner('graphLenses'));
      if(plan.package.palette?.length)guards.push(plugin.receivedSettingsOwner('colorPreferences'));
      return /** The original appearance/remote owners are rechecked inside the established disk queue. */ ()=>alive()&&plugin.isAppearanceOwnerCurrent(appearance)&&guards.every(guard=>guard());
    },
    export:/** Native and public exports share literal labels/Help, privacy refusal and dependency selection. */ request=>{
      const state=plugin.readPortableSharingState();
      if(request.kind==='lens'){
        const lens=state.lenses.find(/** Export exactly one installed definition. */ item=>item.id===request.id);
        if(!lens)throw new PublicApiError('NOT_FOUND','The lens is unavailable.');
        return exportLensPackage(lens,state.palette,LENS_AUTHORING_CONTEXT,request.allowPrivate===true);
      }
      const preset=Object.prototype.hasOwnProperty.call(state.presets,request.id)?state.presets[request.id]:undefined;
      if(!isFacetPreset(preset))throw new PublicApiError('NOT_FOUND','The Facets preset is unavailable.');
      return facetPortablePackage(request.id,preset,{read:()=>state},plugin.translator,request.lensIds??[],request.allowPrivate===true);
    },
  });
  /** Resolve one exact native file path without searching the vault or authorizing note writes. */
  const fileAt=(path:string)=>{
    const file=plugin.app.vault.getFileByPath(path);return file?.path===path?file:null;
  };
  const settingsConfiguration=new PublicApiSettingsConfiguration({sessionId:lifetime,current:alive,now:()=>Date.now(),revision,
    read:()=>plugin.readPublicConfiguration(),
    readDisk:/** Verify through the host's actual data location after the shared writer accepted the save. */ async()=>{
      const disk:unknown=await plugin.loadData();
      if(!disk||typeof disk!=='object'||Array.isArray(disk))throw new Error('Stored settings are unavailable');
      return Object.fromEntries(CONFIGURATION_ROOTS.map(key=>[key,Reflect.get(disk,key) as unknown]));
    },
    pins:/** Keep stable occurrence IDs while resolving only the requested page. */ (pins,offset,limit)=>{
      const ids=savedPinEntries(pins).slice(offset,offset+limit);
      return plugin.readSavedPins(ids.map(row=>row.entry)).map((row,index)=>{
        const page=row.path&&!row.canvas?plugin.index.get(row.path):undefined;
        const label=savedPinPresentation(row,page,page?plugin.index.titleFor(page):undefined,plugin.settings,plugin.translator,'').label;
        return {id:ids[index].id,path:row.path,label,state:row.state,period:row.period,
          kind:row.canvas?'canvas':row.period?'periodic':typeof row.entry==='string'?'fixed':'unsupported'};
      });
    },
    facts:{
      fork:()=>plugin.publicConfigurationThemeFork(),
      pinExists:path=>fileAt(path)!==null,
      paletteUsage:id=>{
        const usage=plugin.viewSettingsRegistry.paletteUsage(plugin.settings.canvasViewSettings);
        return !usage.available||usage.uses.has(id);
      },
    },
    capture:/** Fence external owner changes, theme activation and native-file replacement before storage. */ plan=>{
      const settings=plugin.readPublicConfiguration(),appearance=plugin.captureAppearanceOwner(),opening=revision();
      const roots=CONFIGURATION_ROOTS.filter(key=>Object.prototype.hasOwnProperty.call(plan.after,key));
      requireWritableConfiguration(settings,roots);
      const owners=roots.map(key=>plugin.receivedSettingsOwner(key));
      const files=plan.pinPaths.map(path=>({path,file:fileAt(path)}));
      return ()=>alive()&&revision()===opening&&plugin.isAppearanceOwnerCurrent(appearance)&&owners.every(current=>current())
        &&files.every(({path,file})=>file!==null&&fileAt(path)===file);
    },
    save:(plan,current)=>plugin.applyPublicConfiguration(plan,current),
  });
  const service=new PublicApi({configuration,settingsConfiguration,canvas:canvases.port(),graph:createPublicGraphRead(plugin.index),now:()=>window.performance.now(),
    revisions,
    status:/** Reuse the existing passive status path with its cached Markdown total. */ ()=>plugin.index.publicApiStatus(status()),
    completeOntology:/** Live configuration is sufficient; retirement rejects even before disposal. */ (text,cursor,limit)=>{
      if(!alive())throw new PublicApiError('API_UNAVAILABLE','K-Plex API is unloaded');
      return completeConfiguredOntology(plugin.settings,text,cursor,limit);
    },
    ontologyConfiguration:ontologyEdits,
    ontologyDocuments:/** Lazy cache-reader composition does not touch the graph while ordinary suggestions run. */ (request,current)=>{
      usage??=plugin.index.publicOntologyUsagePager({current:alive,now:()=>Date.now(),uniqueId:()=>runtime.uniqueId(),
        revision:/** Scalar publication coordinates fence cursor continuations without source work. */ ()=>JSON.stringify(revisions())});
      return usage.read(request,current);
    },
    inspectOntologyOccurrences:/** Only this explicitly advertised operation can read saved Markdown text. */ (request,current)=>{
      inspection??=createOntologyOccurrenceInspector({runtime,
        fileForPath:/** Resolve only the caller's exact selected file. */ path=>plugin.app.vault.getFileByPath(path),
        readFile:/** Vault.read supplies current saved bytes, independent of stale metadata/cachedRead. */ file=>plugin.app.vault.read(file),
        hasUnsavedBuffer:/** The existing guard includes main/popout and K-Plex embedded native editors. */ (path,text)=>{
          const file=plugin.app.vault.getFileByPath(path);return !file||!markdownBuffersMatchSaved(plugin.app,file,text);
        },getFrontmatter:getFrontMatterInfo,parseYaml});
      return inspection.inspect(request,()=>alive()&&current());
    },
    ontology:/** Settings provide configured meanings before the graph starts; discovery is explicit and cache-only. */ options=>{
      if(ONTOLOGY_GROUPS.reduce(/** Reject an excessive configured vocabulary before projecting it. */ (count,group)=>count+plugin.settings.hierarchy[group].length,0)>PUBLIC_API_LIMITS.scan)
        throw new PublicApiError('LIMIT_EXCEEDED','Configured ontology exceeds the vocabulary read budget.');
      const discovery=options.includeDiscovered?plugin.index.publicApiDiscoveredFields(options.limit):{items:[],truncated:false};
      const fields=ontologyReadModel(ontologyConfiguration(plugin.settings),plugin.settings.ontologyDescriptions,discovery.items);
      return {fields:fields.slice(0,options.limit),truncated:discovery.truncated||fields.length>options.limit,
        discoveryComplete:options.includeDiscovered&&!discovery.truncated&&plugin.index.publicApiCoverage().complete};
    },
    graphql:transport.execute,
  });
  return {api:Object.freeze({version:1,versions:Object.freeze([1]),v1:service}),canvases,revisions,
    configurationSubmitted:/** Retire captured configurations synchronously before an accepted settings write queues. */ ()=>{if(alive())revision(true);},
    dispose:/** Reject old handles and release all native/index closures before any index teardown. */ ()=>{
      active=false;service.dispose();ontologyEdits.dispose();usage?.dispose();inspection?.dispose();configuration.dispose();settingsConfiguration.dispose();canvases.dispose();transport.dispose();
    }};
}
