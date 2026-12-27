/** Bind lazy structured tooltip content to one mounted gate without putting analytics on the DOM. */
import type {RefCallback} from "react";

export type GateTooltipRow = Readonly<{label: string; count?: number}>;
export type GateTooltipSection = Readonly<{heading: string; rows: readonly GateTooltipRow[]}>;
export type GateTooltipContent = Readonly<{sections: readonly GateTooltipSection[]; note?: string}>;
type GateTooltipReader = () => GateTooltipContent;

const gateTooltipReaders = new WeakMap<HTMLElement, GateTooltipReader>();

/** Bind the host tooltip to a gate ref and revoke this exact binding on replacement or unmount. */
export function gateTooltipRef(read: GateTooltipReader): RefCallback<HTMLSpanElement> {
  return gate => {
    if (!gate) return undefined;
    gateTooltipReaders.set(gate, read);
    return () => {if (gateTooltipReaders.get(gate) === read) gateTooltipReaders.delete(gate);};
  };
}

/** Read the mounted gate only when the shared tooltip owner has accepted its hover. */
export function readGateTooltipContent(gate: HTMLElement): GateTooltipContent | undefined {
  return gateTooltipReaders.get(gate)?.();
}
