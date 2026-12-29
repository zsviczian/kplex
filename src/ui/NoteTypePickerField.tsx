/** Shared React field for native note-type lookup in authored values and predicate operands. */
import {useId, useLayoutEffect, useRef} from "react";
import type KplexPlugin from "../main";
import {bindNoteTypePicker, type TagNameSuggest} from "./TagNameSuggest";

/** Predicates commit a selection or a completed typed draft, so browsing does not run the filter. */
export function NoteTypePickerField({plugin, ownerId, id, label, value, disabled = false, commit = false, className = "", onChange, onPlainEnter}: {
  plugin: KplexPlugin; ownerId?: string; id?: string; label?: string; value: string; disabled?: boolean; commit?: boolean;
  className?: string; onChange: (value: string) => void; onPlainEnter?: (input: HTMLInputElement) => void;
}) {
  const instance = useId();
  const inputRef = useRef<HTMLInputElement>(null), buttonRef = useRef<HTMLButtonElement>(null);
  const suggest = useRef<TagNameSuggest | null>(null);
  const current = useRef({value, onChange, onPlainEnter, commit});
  current.current = {value, onChange, onPlainEnter, commit};
  /** One binding lives as long as this actual input, regardless of filter or draft rerenders. */
  useLayoutEffect(() => {
    const input = inputRef.current, filter = buttonRef.current;
    if (!input || !filter) return;
    const picker = bindNoteTypePicker(plugin, input, filter, ownerId ?? instance, {
      onPlainEnter: input => current.current.onPlainEnter?.(input),
      onChoose: selected => {if (current.current.commit) current.current.onChange(selected);},
    });
    suggest.current = picker;
    return () => {picker.dispose();suggest.current = null;};
  }, [instance, ownerId, plugin]);
  /** External draft resets and temporarily disabled forms follow the shared input lifetime. */
  useLayoutEffect(() => {
    const input = inputRef.current;
    if (input && input.value !== value) input.value = value;
  }, [value]);
  useLayoutEffect(() => {if (disabled) suggest.current?.close();}, [disabled]);

  /** Publish typed predicate values only after the user completes editing the operand. */
  const publish = (input: HTMLInputElement): void => {
    if (commit && !input.matches(":disabled") && input.value !== value) onChange(input.value);
  };
  return <div className={`kplex-note-type-picker ${className}`}>
    <input id={id} aria-label={label} type="text" enterKeyHint="enter" ref={inputRef} defaultValue={value}
      placeholder={plugin.translator("noteType.placeholder")} disabled={disabled}
      onInput={event => {if (!commit) onChange(event.currentTarget.value);}}
      onBlur={event => {if (event.relatedTarget !== buttonRef.current) publish(event.currentTarget);}}
      onKeyDown={event => {
        if (event.key === "Enter" && !event.defaultPrevented && !event.nativeEvent.isComposing && commit) {
          event.preventDefault();publish(event.currentTarget);suggest.current?.close();
        }
      }} />
    <button type="button" ref={buttonRef} disabled={disabled}
      onBlur={event => {if (inputRef.current && event.relatedTarget !== inputRef.current) publish(inputRef.current);}} />
  </div>;
}
