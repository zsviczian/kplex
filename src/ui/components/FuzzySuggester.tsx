/**
 * Reusable React suggestion control independent of Obsidian and graph semantics. Callers supply ranked results, localized labels and actions; the control owns focus, navigation and owner-document portal cleanup.
 * Programmatic focus establishes component state even when a native host already focused the input
 * and repeating DOM focus emits no event. Focus alone never enables a typing-only suggestion list.
 * Results expose accessible names and a tooltip scope; the host shell owns delayed hover hints.
 */
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ChangeEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";

export type FuzzySuggesterProps<T> = {
  value: string;
  onChange: (value: string) => void;
  results?: readonly T[];
  /** Rank only while this control can show suggestions; memoized across unrelated parent edits. */
  getResults?: (query: string) => readonly T[];
  onChoose: (value: T) => void;
  getKey: (value: T) => string;
  getLabel: (value: T) => string;
  getDetail?: (value: T) => string | null | undefined;
  /** Localized copy supplied by the feature; the shared control owns no English defaults. */
  placeholder: string;
  /** Localized accessible name; required even when no visible caption is rendered. */
  ariaLabel: string;
  /** A visible shared form label replaces the standalone accessible-name/tooltip path. */
  inputId?: string;
  labelledBy?: string;
  icon?: ReactNode;
  autoFocus?: boolean;
  disabled?: boolean;
  floating?: boolean;
  /**
   * `app` keeps the historic K-Plex topbar overlay inside `.kplex-app`.
   * `viewport` portals to the document body so a modal cannot clip the result list.
   */
  floatingMode?: "app" | "viewport";
  portalSelector?: string;
  appTopbarSelector?: string;
  maxFloatingHeight?: number;
  /** Caller-requested readable width; viewport suggestions still clamp to the owning visual viewport. */
  minFloatingWidth?: number;
  /** Portal-safe styling for a real consumer's result content, independent of the input ancestor. */
  resultsClassName?: string;
  /** Match a normalized query without changing the caller's editable value. */
  matchingQuery?: string;
  /** Ephemeral caller identity for associating a portaled result list with its owning interaction session. */
  resultsOwnerId?: string;
  /** Composer submit keys accept the selected suggestion before invoking their parent form. */
  preferSuggestionOnModifiedEnter?: boolean;
  /** Tab can choose the highlighted result or complete part of its value while keeping the popup open. */
  suggestionTab?: "choose" | ((value: T) => void);
  /** Confirm the field, after accepting any selected suggestion, before the owning form moves focus. */
  onPlainEnter?: (input: HTMLInputElement) => void;
  resultPrefix?: (value: T) => ReactNode;
  onEnterWithoutResult?: () => void;
  onCtrlEnter?: () => void;
  openResultsOnFocus?: boolean;
  onFocusChange?: (focused: boolean) => void;
  /** Explicit popup dismissal can retire a caller's search draft without changing native input focus or choosing a value. */
  onDismiss?: () => void;
  /** Increment to imperatively focus this input and reopen its result list. */
  focusRequest?: number;
  inputTitle?: string;
  inputKeyShortcuts?: string;
  className?: string;
  highlightMatches?: boolean;
  /** Explicitly reveal caller-supplied choices, including when the input is empty. */
  disclosure?: { label: string; icon: ReactNode; onOpen: () => void; touchBrowseWithoutKeyboard?: boolean };
  /** Keep the input/results open after choosing an item. Useful for repeated in-place find. */
  closeOnChoose?: boolean;
  /** Committed-value pickers discard their separate search draft when native focus leaves the field. */
  closeOnBlur?: boolean;
  /** Editable value pickers can expose their popup as a single-select ARIA listbox. */
  combobox?: boolean;
  /** Advance to the next result after choosing while the list stays open. */
  advanceOnChoose?: boolean;
};

function matchIndices(text: string, rawQuery: string): Set<number> {
  const query = rawQuery.trim().toLocaleLowerCase();
  if (!query) return new Set();
  const lower = text.toLocaleLowerCase();
  const contiguous = lower.indexOf(query);
  if (contiguous >= 0) {
    return new Set(Array.from({ length: query.length }, (_, offset) => contiguous + offset));
  }

  const indices = new Set<number>();
  let cursor = 0;
  for (const char of query) {
    const found = lower.indexOf(char, cursor);
    if (found < 0) return new Set();
    indices.add(found);
    cursor = found + 1;
  }
  return indices;
}

function highlightedText(text: string, query: string): ReactNode {
  const indices = matchIndices(text, query);
  if (!indices.size) return text;

  const parts: ReactNode[] = [];
  let start = 0;
  let currentMatch = indices.has(0);
  for (let index = 1; index <= text.length; index += 1) {
    const nextMatch = index < text.length && indices.has(index);
    if (index < text.length && nextMatch === currentMatch) continue;
    const fragment = text.slice(start, index);
    parts.push(currentMatch
      ? <mark key={`${start}:m`} className="kplex-fuzzy-match">{fragment}</mark>
      : <span key={`${start}:t`}>{fragment}</span>);
    start = index;
    currentMatch = nextMatch;
  }
  return <>{parts}</>;
}

/**
 * Shared K-Plex fuzzy-input chrome used by graph search and relationship creation.
 * Callers own ranking; this component owns focus, keyboard navigation, highlighting,
 * and optional portal positioning.
 */
export function FuzzySuggester<T>({
  value,
  onChange,
  results,
  getResults,
  onChoose,
  getKey,
  getLabel,
  getDetail,
  placeholder,
  ariaLabel,
  inputId,
  labelledBy,
  icon,
  autoFocus = false,
  disabled = false,
  floating = false,
  floatingMode = "app",
  portalSelector,
  appTopbarSelector,
  maxFloatingHeight = 440,
  minFloatingWidth = 0,
  resultsClassName = "",
  matchingQuery,
  resultsOwnerId,
  preferSuggestionOnModifiedEnter = false,
  suggestionTab,
  onPlainEnter,
  resultPrefix,
  onEnterWithoutResult,
  onCtrlEnter,
  openResultsOnFocus = true,
  onFocusChange,
  onDismiss,
  focusRequest,
  inputTitle,
  inputKeyShortcuts,
  className = "",
  highlightMatches = true,
  closeOnChoose = true,
  closeOnBlur = false,
  combobox = false,
  advanceOnChoose = false,
  disclosure,
}: FuzzySuggesterProps<T>) {
  const popupId = useId();
  const [focused, setFocused] = useState(false);
  const [editedSinceFocus, setEditedSinceFocus] = useState(false);
  const [resultsDismissed, setResultsDismissed] = useState(false);
  const [explicitlyOpened, setExplicitlyOpened] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [overlayStyle, setOverlayStyle] = useState<CSSProperties | null>(null);
  const shellRef = useRef<HTMLDivElement | null>(null);
  const resultsRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const disclosurePointer = useRef("");

  const canShowResults = focused && !resultsDismissed && (
    explicitlyOpened || openResultsOnFocus || (editedSinceFocus && value.trim().length > 0)
  );
  const visibleResults = useMemo(/** Hidden controls never invoke a potentially large search provider. */ () =>
    canShowResults ? getResults?.(value) ?? results ?? [] : [], [canShowResults, getResults, results, value]);
  const clampedSelectedIndex = visibleResults.length ? Math.max(0, Math.min(visibleResults.length - 1, selectedIndex)) : 0;
  const ownerDocument = shellRef.current?.ownerDocument ?? null;
  const ownerWindow = ownerDocument?.defaultView ?? null;
  const portalRoot = floating
    ? (floatingMode === "viewport"
      ? ownerDocument?.body ?? null
      : portalSelector ? shellRef.current?.closest<HTMLElement>(portalSelector) ?? null : null)
    : null;
  const popupVisible = focused && visibleResults.length > 0 && (!floating || Boolean(portalRoot && overlayStyle));

  /** Dismiss without changing focus or committing a value; callers may restore their accepted display. */
  const dismissResults = () => {
    setExplicitlyOpened(false);
    setResultsDismissed(true);
    setSelectedIndex(0);
    onDismiss?.();
  };

  /** Keyboard and desktop browsing keep input focus. An opted-in touch disclosure focuses its
   * button so the complete list can open without an iPhone software keyboard. */
  const openDisclosure = (touchTrigger?: HTMLButtonElement) => {
    if (!disclosure) return;
    touchTrigger?.focus({ preventScroll: true });
    disclosure.onOpen();
    if (!touchTrigger) inputRef.current?.focus({ preventScroll: true });
    setFocused(true);
    setExplicitlyOpened(true);
    setResultsDismissed(false);
    setSelectedIndex(0);
  };

  /** Retire the popup; committed-value combobox acceptance retains its editable DOM focus. */
  const closeResults = (blurInput: boolean) => {
    setExplicitlyOpened(false);
    setFocused(!blurInput);
    setEditedSinceFocus(false);
    setResultsDismissed(!blurInput);
    setSelectedIndex(0);
    const input = inputRef.current;
    if (blurInput && input && input.ownerDocument.activeElement === input) input.blur();
    onFocusChange?.(false);
  };

  /** Outside interaction and native blur retain their existing focus-release behavior. */
  const close = () => closeResults(true);

  /** Confirm the highlighted value; keyboard confirmation can transfer focus without a transient blur. */
  const choose = (item: T, keepInputFocus = false) => {
    onChoose(item);
    if (closeOnChoose) {
      closeResults(!combobox && !keepInputFocus);
      return;
    }
    if (advanceOnChoose && visibleResults.length > 0) {
      setSelectedIndex((current) => (Math.max(0, Math.min(visibleResults.length - 1, current)) + 1) % visibleResults.length);
    }
  };

  useEffect(() => {
    setSelectedIndex(0);
  }, [value]);

  const focusInput = useCallback(/**
   * Begin the same editable focus lifetime for autofocus and explicit requests before DOM focus.
   * A native host may already own focus without delivering React's focus event; retain typing-only
   * disclosure policy by resetting editing/dismissal rather than assuming a fresh event will do so.
   */ (): void => {
    const input = inputRef.current;
    if (!input) return;
    setFocused(true);
    setEditedSinceFocus(false);
    setResultsDismissed(false);
    input.focus({ preventScroll: true });
    onFocusChange?.(true);
  }, [onFocusChange]);

  useEffect(/** Autofocus shares explicit focus-state ownership even when the DOM is already active. */ () => {
    if (autoFocus) focusInput();
  }, [autoFocus, focusInput]);

  useEffect(/** Reopen a caller-requested focus lifetime without requiring a new native focus event. */ () => {
    if (focusRequest) focusInput();
  }, [focusRequest, focusInput]);

  useEffect(/** Native modal dismissal uses the current optional draft-restoration capability and the same owned shell. */ () => {
    const shell = shellRef.current;
    if (!shell) return;
    const dismiss = () => dismissResults();
    shell.addEventListener("kplex-dismiss-suggestions", dismiss);
    return () => shell.removeEventListener("kplex-dismiss-suggestions", dismiss);
  }, [onDismiss]);

  useEffect(() => {
    if (!focused || !ownerDocument || !ownerWindow) return;
    const shell = shellRef.current;
    if (!shell) return;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (target && (shell.contains(target) || resultsRef.current?.contains(target))) return;
      close();
    };
    const cleanup = () => ownerDocument.removeEventListener("pointerdown", onPointerDown, true);
    ownerDocument.addEventListener("pointerdown", onPointerDown, true);
    ownerWindow.addEventListener("pagehide", cleanup, { once: true });
    return () => {
      cleanup();
      ownerWindow.removeEventListener("pagehide", cleanup);
    };
  }, [focused, ownerDocument, ownerWindow]);

  useLayoutEffect(() => {
    if (!floating || !focused || !visibleResults.length) {
      setOverlayStyle(null);
      return;
    }

    const shell = shellRef.current;
    if (!shell) return;
    if (!ownerWindow) return;
    const visualViewport = ownerWindow.visualViewport;
    const adaptiveModal = floatingMode === "viewport" ? shell.closest<HTMLElement>(".kplex-mobile-adaptive-modal") : null;

    const updatePosition = () => {
      const shellRect = shell.getBoundingClientRect();
      const margin = 8;
      const gap = 6;

      if (floatingMode === "viewport") {
        // A mobile software keyboard shrinks the visual viewport without necessarily changing
        // innerHeight. Keep body-portalled suggestions inside the part the user can actually see.
        // A native sheet may learn its keyboard inset from Obsidian before the browser reports it.
        const viewportValue = (property: string, fallback: number): number => {
          const value = Number.parseFloat(adaptiveModal?.style.getPropertyValue(property) ?? "");
          return Number.isFinite(value) ? value : fallback;
        };
        const viewportLeft = viewportValue("--kplex-visible-left", visualViewport?.offsetLeft ?? 0);
        const viewportTop = viewportValue("--kplex-visible-top", visualViewport?.offsetTop ?? 0);
        const viewportWidth = viewportValue("--kplex-visible-width", visualViewport?.width ?? ownerWindow.innerWidth);
        const viewportBottom = viewportTop + viewportValue("--kplex-visible-height", visualViewport?.height ?? ownerWindow.innerHeight);
        const width = Math.min(Math.max(shellRect.width, minFloatingWidth), Math.max(0, viewportWidth - margin * 2));
        const left = Math.max(viewportLeft + margin, Math.min(shellRect.left, viewportLeft + viewportWidth - margin - width));
        const belowTop = Math.max(shellRect.bottom + gap, viewportTop + margin);
        const aboveBottom = Math.min(shellRect.top - gap, viewportBottom - margin);
        const below = Math.max(0, viewportBottom - margin - belowTop);
        const above = Math.max(0, aboveBottom - viewportTop - margin);
        const openBelow = below >= Math.min(180, maxFloatingHeight) || below >= above;
        const maxHeight = Math.max(0, Math.min(maxFloatingHeight, openBelow ? below : above));
        const style: CSSProperties = {
          position: "fixed",
          left,
          width,
          maxHeight,
          zIndex: 10000,
        };
        if (openBelow) style.top = belowTop;
        else style.bottom = ownerWindow.innerHeight - aboveBottom;
        setOverlayStyle(style);
        return;
      }

      const app = portalSelector ? shell.closest<HTMLElement>(portalSelector) ?? null : null;
      const topbar = appTopbarSelector ? shell.closest<HTMLElement>(appTopbarSelector) ?? null : null;
      if (!app || !topbar) return;
      const appRect = app.getBoundingClientRect();
      const topbarRect = topbar.getBoundingClientRect();
      const availableWidth = Math.max(0, appRect.width - margin * 2);
      const width = Math.min(780, Math.max(shellRect.width, Math.min(620, availableWidth)), availableWidth);
      const minLeft = margin;
      const maxLeft = Math.max(minLeft, appRect.width - margin - width);
      const left = Math.min(maxLeft, Math.max(minLeft, shellRect.left - appRect.left));
      const top = Math.max(0, topbarRect.bottom - appRect.top + gap);
      const maxHeight = Math.max(0, Math.min(maxFloatingHeight, appRect.height - top - margin));
      setOverlayStyle({ left, top, width, maxHeight });
    };

    updatePosition();
    const OwnerResizeObserver = ownerWindow.ResizeObserver;
    const resizeObserver = OwnerResizeObserver ? new OwnerResizeObserver(updatePosition) : null;
    if (adaptiveModal) resizeObserver?.observe(adaptiveModal.closest(".modal-container") ?? adaptiveModal);
    const app = floatingMode === "app" && portalSelector ? shell.closest<HTMLElement>(portalSelector) : null;
    const topbar = floatingMode === "app" && appTopbarSelector ? shell.closest<HTMLElement>(appTopbarSelector) : null;
    if (app) resizeObserver?.observe(app);
    if (topbar) resizeObserver?.observe(topbar);
    resizeObserver?.observe(shell);
    const cleanup = () => {
      resizeObserver?.disconnect();
      ownerWindow.removeEventListener("resize", updatePosition);
      ownerWindow.removeEventListener("scroll", updatePosition, true);
      visualViewport?.removeEventListener("resize", updatePosition);
      visualViewport?.removeEventListener("scroll", updatePosition);
    };
    ownerWindow.addEventListener("resize", updatePosition);
    ownerWindow.addEventListener("scroll", updatePosition, true);
    visualViewport?.addEventListener("resize", updatePosition);
    visualViewport?.addEventListener("scroll", updatePosition);
    ownerWindow.addEventListener("pagehide", cleanup, { once: true });

    return () => {
      cleanup();
      ownerWindow.removeEventListener("pagehide", cleanup);
    };
  }, [appTopbarSelector, floating, floatingMode, focused, visibleResults.length, maxFloatingHeight, minFloatingWidth, ownerDocument, ownerWindow, portalSelector]);

  useEffect(() => {
    const container = resultsRef.current;
    if (!container || !visibleResults.length) return;
    container.querySelector<HTMLElement>(`[data-kplex-fuzzy-index="${clampedSelectedIndex}"]`)?.scrollIntoView({ block: "nearest" });
  }, [clampedSelectedIndex, visibleResults.length]);

  /** Preserve IME/widget ownership; one Enter accepts a suggestion or submits, never both. */
  const onKeyDown = (event: ReactKeyboardEvent<HTMLInputElement | HTMLButtonElement>) => {
    if (event.nativeEvent.isComposing || event.key === "Dead" || event.getModifierState("AltGraph")) return;
    if (event.key === "Tab") {
      const selected = visibleResults[clampedSelectedIndex];
      if (suggestionTab && selected !== undefined && !event.shiftKey && !event.altKey && !event.ctrlKey && !event.metaKey) {
        event.preventDefault();
        event.stopPropagation();
        if (!event.repeat) {
          if (suggestionTab === "choose") choose(selected, true);
          else suggestionTab(selected);
        }
        return;
      }
      // Leave normal browser focus order intact. Tab dismisses suggestions without choosing one;
      // a retained floating list must never cover the next form control after focus has moved.
      dismissResults(); setFocused(false); onFocusChange?.(false);
      return;
    }
    if (event.key === "Escape") {
      if (visibleResults.length) {
        event.preventDefault();
        event.stopPropagation();
        dismissResults();
      }
      return;
    }
    if (combobox && disclosure && event.key === "ArrowDown" && !visibleResults.length) {
      event.preventDefault();
      openDisclosure();
      return;
    }
    if (event.key === "ArrowDown" && visibleResults.length) {
      event.preventDefault();
      setSelectedIndex((current) => Math.min(visibleResults.length - 1, current + 1));
      return;
    }
    if (event.key === "ArrowUp" && visibleResults.length) {
      event.preventDefault();
      setSelectedIndex((current) => Math.max(0, current - 1));
      return;
    }
    if (event.key === "Enter" && event.repeat) {
      event.preventDefault(); event.stopPropagation(); return;
    }
    if (event.key === "Enter" && !event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey && onPlainEnter && inputRef.current) {
      const input = inputRef.current;
      event.preventDefault(); event.stopPropagation();
      const selected = visibleResults[clampedSelectedIndex];
      if (selected !== undefined) choose(selected, true);
      else {dismissResults(); onEnterWithoutResult?.();}
      onPlainEnter(input);
      return;
    }
    if (event.key === "Enter" && visibleResults.length && (!(event.ctrlKey || event.metaKey) || preferSuggestionOnModifiedEnter)) {
      event.preventDefault(); event.stopPropagation();
      const selected = visibleResults[clampedSelectedIndex];
      if (selected) choose(selected);
      return;
    }
    if (event.key === "Enter" && (event.ctrlKey || event.metaKey) && onCtrlEnter) {
      event.preventDefault();
      event.stopPropagation();
      onCtrlEnter();
      return;
    }
    // A parent native composer may own modified submit; pass it through when this widget has no callback.
    if (event.key === "Enter" && (event.ctrlKey || event.metaKey) && !onCtrlEnter) return;
    if (event.key === "Enter") {
      event.preventDefault();
      const selected = visibleResults[clampedSelectedIndex];
      if (selected) choose(selected);
      else onEnterWithoutResult?.();
    }
  };

  const list = focused && visibleResults.length > 0
    ? <div ref={resultsRef} id={combobox ? popupId : undefined} role={combobox ? "listbox" : undefined}
      aria-labelledby={combobox ? labelledBy : undefined} aria-label={combobox && !labelledBy ? ariaLabel : undefined}
      data-fuzzy-owner={resultsOwnerId} data-kplex-tooltip-scope className={`kplex-search-results${floating ? " kplex-fuzzy-floating-results" : " kplex-fuzzy-inline-results"}${resultsClassName ? ` ${resultsClassName}` : ""}`} style={floating ? overlayStyle ?? undefined : undefined}>
      {visibleResults.map((item, resultIndex) => {
        const label = getLabel(item);
        const detail = getDetail?.(item);
        const highlightQuery = highlightMatches ? matchingQuery ?? value : "";
        return <button
          key={getKey(item)}
          id={combobox ? `${popupId}-option-${resultIndex}` : undefined}
          role={combobox ? "option" : undefined}
          aria-selected={combobox ? resultIndex === clampedSelectedIndex : undefined}
          tabIndex={combobox ? -1 : undefined}
          data-kplex-fuzzy-index={resultIndex}
          className={`kplex-search-result${resultPrefix ? " has-prefix" : ""}${resultIndex === clampedSelectedIndex ? " is-selected" : ""}`}
          aria-label={detail ? `${label}\n${detail}` : label}
          onMouseDown={(event: MouseEvent<HTMLButtonElement>) => event.preventDefault()}
          onMouseEnter={() => setSelectedIndex(resultIndex)}
          onClick={() => choose(item)}
        >
          {resultPrefix ? <span className="kplex-search-result-prefix" aria-hidden="true">{resultPrefix(item)}</span> : null}
          <span>{highlightedText(label, highlightQuery)}</span>{detail ? <small>{highlightedText(detail, highlightQuery)}</small> : null}
        </button>;
      })}
    </div>
    : null;

  const resultList = floating && portalRoot && overlayStyle && list ? createPortal(list, portalRoot) : (!floating ? list : null);

  return <div ref={shellRef} className={`kplex-search-shell kplex-fuzzy-search${className ? ` ${className}` : ""}`}>
    {icon ? <div className="kplex-search-icon">{icon}</div> : null}
    <input
      ref={inputRef}
      type="text"
      role={combobox ? "combobox" : undefined}
      id={inputId}
      className="kplex-search"
      value={value}
      disabled={disabled}
      onChange={/** Typing exits complete-choice browsing and returns ranking to the caller. */ (event: ChangeEvent<HTMLInputElement>) => {
        setExplicitlyOpened(false);
        setEditedSinceFocus(true);
        setResultsDismissed(false);
        onChange(event.currentTarget.value);
      }}
      onFocus={() => {
        setFocused(true);
        setEditedSinceFocus(false);
        setResultsDismissed(false);
        onFocusChange?.(true);
      }}
      onBlur={closeOnBlur ? close : undefined}
      onKeyDown={onKeyDown}
      placeholder={placeholder}
      aria-label={labelledBy ? undefined : ariaLabel}
      title={inputTitle}
      aria-keyshortcuts={inputKeyShortcuts}
      aria-labelledby={labelledBy}
      aria-expanded={combobox ? popupVisible : focused && visibleResults.length > 0}
      aria-haspopup={combobox ? "listbox" : undefined}
      aria-autocomplete={combobox ? "list" : undefined}
      aria-controls={combobox && popupVisible ? popupId : undefined}
      aria-activedescendant={combobox && popupVisible ? `${popupId}-option-${clampedSelectedIndex}` : undefined}
      enterKeyHint={onPlainEnter ? "enter" : undefined}
      autoComplete="off"
    />
    {disclosure ? <button
      type="button"
      className="kplex-fuzzy-disclosure"
      tabIndex={combobox ? -1 : undefined}
      disabled={disabled}
      aria-label={disclosure.label}
      aria-expanded={combobox ? popupVisible : focused && visibleResults.length > 0}
      aria-haspopup={combobox ? "listbox" : undefined}
      aria-controls={combobox && popupVisible ? popupId : undefined}
      onPointerDown={/** WebKit can deliver a MouseEvent for the click that follows touch. */ event => {
        disclosurePointer.current = event.pointerType;
      }}
      onPointerCancel={/** A scroll or cancelled touch never opens the keyboard-free list. */ () => {disclosurePointer.current = "";}}
      onMouseDown={/** Keep focus in the text field while operating its disclosure. */ (event) => event.preventDefault()}
      onBlur={disclosure.touchBrowseWithoutKeyboard ? close : undefined}
      onKeyDown={disclosure.touchBrowseWithoutKeyboard && popupVisible ? onKeyDown : undefined}
      onClick={/** Reveal the caller's complete choice collection without changing its text. */ event => {
        const touch = disclosure.touchBrowseWithoutKeyboard && disclosurePointer.current === "touch";
        disclosurePointer.current = "";
        if (focused && explicitlyOpened && !resultsDismissed) {
          dismissResults();
          return;
        }
        openDisclosure(touch ? event.currentTarget : undefined);
      }}
    >{disclosure.icon}</button> : null}
    {resultList}
  </div>;
}
