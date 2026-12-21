/** Native input adapter for reciprocal ontology matching and explicit new-partner choices.
 * The caller validates assignments and supplies its identity for native rows outside the modal. */
import {AbstractInputSuggest,type App} from 'obsidian';
import {fuzzyFilterStrings} from './FuzzySearchInput';
import {ontologyFieldDetail,ontologyFieldViews,ontologyFuzzyMatches} from './features/ontologyPresentation';
import {normalizeFieldName} from '../core/contracts/fieldName';
import type {OntologyDescriptions} from '../core/contracts/ontologyReadModel';
import type {OntologyConfiguration} from '../core/contracts/ontologyConfiguration';
import type {Translator} from '../lang';

/** Existing physical names remain plain strings; creation is an explicit, revalidated intent. */
type OntologyPartnerSuggestion=string|Readonly<{create:string}>;

export class OntologyPartnerSuggest extends AbstractInputSuggest<OntologyPartnerSuggestion> {
  /** Attach one input and retain the invoking editor's popup identity for its lifetime. */
  constructor(
    app: App,
    input: HTMLInputElement,
    private readonly fields: () => readonly string[],
    private readonly choose: (field: string, create: boolean) => void,
    private readonly configuration?: () => OntologyConfiguration,
    private readonly translate?: Translator,
    private readonly canCreate?: (field: string) => boolean,
    private readonly descriptions: () => OntologyDescriptions = () => ({}),
    private readonly ownerId?: string,
  ) {
    super(app, input);
    this.limit = 24;
  }
  /** Reuse reciprocal-field matching and reserve a row for a valid, explicitly new name. */
  protected getSuggestions(query:string):OntologyPartnerSuggestion[]{
    const field=query.trim(),create=Boolean(this.translate&&this.canCreate?.(field));
    const fields=this.fields(),views=this.configuration?ontologyFieldViews(this.configuration(),[],this.descriptions()):[];
    const matches:OntologyPartnerSuggestion[]=ontologyFuzzyMatches(fields,views,query,fuzzyFilterStrings,this.limit-(create?1:0));
    if(create)matches.push({create:field});
    return matches;
  }
  /** Tag both native row kinds before the parent sees a pointer press on their contents. */
  renderSuggestion(suggestion:OntologyPartnerSuggestion,element:HTMLElement):void {
    if (this.ownerId) element.dataset.fuzzyOwner = this.ownerId;
    if(typeof suggestion!=='string'){
      element.createDiv({text:this.translate!('ontology.manager.createPartnerChoice',{field:suggestion.create}),cls:'suggestion-title'});return;
    }
    const field=suggestion;
    element.createDiv({text:field,cls:'suggestion-title'});
    if(this.configuration&&this.translate){const view=ontologyFieldViews(this.configuration(),[],this.descriptions()).find(/** Locate the selectable physical field without changing its identity. */ item=>item.key===normalizeFieldName(field));element.createDiv({text:ontologyFieldDetail(view?{...view,description:undefined}:undefined,this.translate),cls:'suggestion-note'});if(view?.description)element.createDiv({text:view.description,cls:'suggestion-note kplex-ontology-description',attr:{'aria-label':view.description}});element.setAttribute('aria-label',[field,ontologyFieldDetail(view,this.translate)].join('\n'));}
  }
  /** Accept only a still-eligible native choice; closing cannot retarget another editor. */
  selectSuggestion(suggestion:OntologyPartnerSuggestion):void {
    const create=typeof suggestion!=='string',field=typeof suggestion==='string'?suggestion:suggestion.create;
    if(create?this.canCreate?.(field):this.fields().includes(field)){this.setValue(field);this.choose(field,create);}
    this.close();
  }
}
