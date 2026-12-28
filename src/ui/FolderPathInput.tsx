/**
 * Shared folder-path field for native destinations and optional settings. Callers supply
 * a one-time native folder inventory and own validation/writes; this control only edits text and
 * delegates bounded suggestions, keyboard ownership and owner-document portals to FuzzySearchInput.
 */
import { createElement, useMemo } from "react";
import type { Translator } from "../lang";
import { ObsidianIcon } from "./ObsidianIcon";
import { FuzzySearchInput, fuzzyFilterStrings } from "./FuzzySearchInput";

export type FolderPathInputProps = {
  value: string;
  onChange: (value: string) => void;
  folders: readonly string[];
  translate: Translator;
  disabled?: boolean;
  autoFocus?: boolean;
  /** Native materialization may prefill/focus a destination without opening suggestions. */
  openResultsOnFocus?: boolean;
  resultsOwnerId?: string;
  /** Optional source folders distinguish disabled blank from an explicit vault-root slash. */
  preserveEmpty?: boolean;
  /** Integrated settings retain their visible field name instead of the generic destination label. */
  ariaLabel?: string;
  /** A shared visible field label supplies the same input identity and accessible name. */
  inputId?: string;
  labelledBy?: string;
  onPlainEnter?: (input: HTMLInputElement) => void;
  /** Settings can expose an explicit browse action alongside the editable path. */
  browse?: boolean;
};

/** Complete the next segment of a rooted match, or the full path of a fuzzy match elsewhere. */
export function completeFolderPathSegment(query: string, selected: string): string {
  if (selected === "/") return selected;
  const parent = query.slice(0, query.lastIndexOf("/") + 1);
  const boundary = selected.toLocaleLowerCase().startsWith(query.toLocaleLowerCase())
    ? selected.indexOf("/", parent.length) : -1;
  return `${boundary < 0 ? selected : selected.slice(0, boundary)}/`;
}

/** Keep normal quick-create focus in the name field; folders disclose only while deliberately edited. */
export function FolderPathInput({ value, onChange, folders, translate, disabled, autoFocus, openResultsOnFocus = true, resultsOwnerId, preserveEmpty = false, ariaLabel, inputId, labelledBy, onPlainEnter, browse }: FolderPathInputProps) {
  // Vault-relative inventory paths omit a root slash. Keep that input spelling out of search
  // matching/highlighting while retaining the user's destination text for native validation.
  const query = value.replaceAll("\\", "/").replace(/^\/+/, "");
  const results = useMemo(/** Only an explicit folder interaction ranks the already captured paths. */ () =>
    fuzzyFilterStrings(folders, query, 24, { caseSensitiveIdentity: true }), [folders, query]);
  return createElement(FuzzySearchInput<string>, {
    value: preserveEmpty ? value : value || "/", results, inputId, labelledBy,
    onChange,
    onChoose: onChange,
    suggestionTab: /** Retain the input and continue from the accepted directory segment. */ folder => onChange(completeFolderPathSegment(query, folder)),
    onPlainEnter,
    combobox: browse,
    disclosure: browse ? {label: translate("folderPicker.browse"), icon: createElement(ObsidianIcon, {name: "chevron-down", size: 16}),
      touchBrowseWithoutKeyboard: true, onOpen: () => {}} : undefined,
    getKey: /** A folder's native case-sensitive path is its stable suggestion key. */ folder => folder,
    getLabel: /** Root remains an explicit, localized destination. */ folder => folder === "/" ? translate("common.vaultRoot") : folder,
    placeholder: translate("folderPicker.placeholder"), ariaLabel: ariaLabel ?? translate("folderPicker.label"),
    className: "kplex-folder-path-input", icon: "", disabled, autoFocus,
    floating: true, floatingMode: "viewport", maxFloatingHeight: 320, minFloatingWidth: browse ? undefined : 560, resultsOwnerId,
    resultsClassName: "kplex-folder-path-results", matchingQuery: query,
    preferSuggestionOnModifiedEnter: true, openResultsOnFocus,
  });
}
