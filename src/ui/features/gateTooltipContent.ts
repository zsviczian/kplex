/** Bind lazy structured tooltip content to one mounted gate without putting analytics on the DOM. */
export type GateTooltipRow = Readonly<{label: string; count?: number}>;
export type GateTooltipSection = Readonly<{heading: string; rows: readonly GateTooltipRow[]}>;
export type GateTooltipContent = Readonly<{sections: readonly GateTooltipSection[]; note?: string}>;
type GateTooltipReader = () => GateTooltipContent;

const gateTooltipReaders = new WeakMap<HTMLElement, GateTooltipReader>();

/** Revoke this exact binding when the gate is replaced or unmounted. */
export function bindGateTooltipContent(gate: HTMLElement, read: GateTooltipReader): () => void {
  gateTooltipReaders.set(gate, read);
  return () => {if (gateTooltipReaders.get(gate) === read) gateTooltipReaders.delete(gate);};
}

/** Read the mounted gate only when the shared tooltip owner has accepted its hover. */
export function readGateTooltipContent(gate: HTMLElement): GateTooltipContent | undefined {
  return gateTooltipReaders.get(gate)?.();
}
