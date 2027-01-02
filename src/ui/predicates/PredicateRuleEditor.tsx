/** Bounded rule authoring using the same controlled condition rows as Graph Lenses. The native
 * parent retains its draft/save/lifetime; this component never reads metadata or writes settings. */
import {useEffect, useId, useState} from "react";
import type {ReactNode} from "react";
import type {Translator} from "../../lang";
import {buildGraphLensSimpleExpression, defaultGraphLensSimpleModel, tryParseLosslessGraphLensSimpleExpression, type GraphLensSimpleCondition, type GraphLensSimpleField} from "../../lens/GraphLensSimple";
import {tryParseGraphPredicateExpression} from "../../core/plex/predicateParser";
import {PredicateConditions} from "./PredicateConditions";
import {PredicateExpressionField} from "./PredicateExpressionField";
import {defaultOperator, fieldOptions, simpleValidation, finiteValueChoices} from "./conditionChoices";
import {graphLensValidationMessage} from "./predicateMessages";
import {ObsidianIcon} from "../ObsidianIcon";

export type PredicateSuggestions = Readonly<{properties: readonly string[]; tags: readonly string[]; folders: readonly string[]; noteTypes?: readonly string[]}>;
/** Each mounted category retains input focus while updating the owning native draft. */
export function PredicateRuleEditor({initial, onChange, onValidityChange, translate, suggestions, allowedFields, noteTypePicker}: {
  initial: string; onChange: (source: string) => void; onValidityChange?: (valid: boolean) => void; translate: Translator;
  suggestions?: PredicateSuggestions; allowedFields?: readonly GraphLensSimpleField[];
  noteTypePicker?: (value: string, onChange: (value: string) => void) => ReactNode;
}) {
  const defaultField = allowedFields?.[0];
  /** Scoped consumers use only their available data and retain other expressions in advanced mode. */
  const simpleModel = (source: string) => {
    if (!source.trim()) {
      const model = defaultGraphLensSimpleModel("node");
      if (defaultField) {model.conditions[0].field = defaultField;model.conditions[0].operator = defaultOperator(defaultField);}
      return model;
    }
    const model = tryParseLosslessGraphLensSimpleExpression(source);
    return allowedFields && model?.conditions.some(condition => !allowedFields.includes(condition.field)) ? null : model;
  };
  const [simple, setSimple] = useState(() => simpleModel(initial)), [expression, setExpression] = useState(initial);
  const [mode, setMode] = useState<"simple" | "code">(simple ? "simple" : "code");
  const [conversionError, setConversionError] = useState(false), id = useId();
  const fields = fieldOptions(translate), options = [...fields.node, ...fields.edge, ...fields.evidence]
    .filter(field => !allowedFields || allowedFields.includes(field.value));
  /** Reuse canonical finite values for the fields available to publication rules. */
  const valueChoices = (condition: GraphLensSimpleCondition) => finiteValueChoices(condition.field, translate);
  const issue = expression.trim() ? tryParseGraphPredicateExpression(expression).error : undefined;
  const error = conversionError ? translate("filter.advancedCannotSimple") : mode === "simple" && simple ? simpleValidation(simple, translate)
    : issue ? graphLensValidationMessage({code: "parse", issue}, translate) : null;
  const valid = Boolean(expression.trim()) && !error && !issue;
  useEffect(() => {onValidityChange?.(valid);}, [onValidityChange, valid]);
  const update = (source: string): void => {setExpression(source);setConversionError(false);onChange(source);};
  return <div className="kplex-predicate-rule-editor">
    <div className="kplex-lens-editor-mode" role="group" aria-label={translate("filter.editorMode")}>
      <button type="button" className={mode === "simple" ? "is-on" : ""} onClick={() => {
        if (mode === "simple") return;
        const model = simpleModel(expression);
        if (!model) {setConversionError(true);return;}setSimple(model);setMode("simple");setConversionError(false);
      }}><ObsidianIcon name="list-filter" size={13} /> {translate("filter.simple")}</button>
      <button type="button" className={mode === "code" ? "is-on" : ""} onClick={() => {setMode("code");setConversionError(false);}}><ObsidianIcon name="code-2" size={13} /> {translate("filter.code")}</button>
    </div>
    {mode === "simple" && simple ? <PredicateConditions model={simple} onChange={model => {setSimple(model);update(buildGraphLensSimpleExpression(model));}}
      scope="node" fields={options} translate={translate} propertyListId={`${id}-properties`} valueChoices={valueChoices}
      maximumConditions={32} defaultField={defaultField} noteTypePicker={noteTypePicker}
      datalistForField={field => field === "file.tags" ? `${id}-tags` : field === "file.folder" ? `${id}-folders` : field === "evidence.fieldName" ? `${id}-properties` : undefined} />
      : <PredicateExpressionField label={translate("filter.expression")} maxLength={2048} value={expression} onChange={update} />}
    <datalist id={`${id}-properties`}>{suggestions?.properties.map(value => <option key={value} value={value} />)}</datalist>
    <datalist id={`${id}-tags`}>{suggestions?.tags.map(value => <option key={value} value={value} />)}</datalist>
    <datalist id={`${id}-folders`}>{suggestions?.folders.map(value => <option key={value} value={value} />)}</datalist>
    {error && <div className="kplex-lens-error" role="status">{error}</div>}
  </div>;
}
