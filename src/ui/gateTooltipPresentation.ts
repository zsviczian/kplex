/** Shared compact gate analytics and accessible count labels for canvas and saved navigation nodes. */
import type {GateAnalytics, GateAnalyticsRole} from "../core/plex/gateAnalytics";
import type {TranslationKey, Translator} from "../lang";
import type {GateSide, GateStat} from "../types";
import type {GateTooltipContent, GateTooltipRow, GateTooltipSection} from "./features/gateTooltipContent";
import {physicalPositionLabel} from "./features/positionPresentation";

type CountKey = Extract<TranslationKey, `node.gateCount.${string}`>;

export const DEFAULT_GATE_ROLES = {top: "parent", bottom: "child", left: "left", right: "right"} as const;
const MAX_TOOLTIP_ONTOLOGIES = 8;

/** Present populated ontology categories and the type counts applicable to this gate. */
export function formatGateAnalytics(data: GateAnalytics | null, role: GateAnalyticsRole, translate: Translator): GateTooltipContent {
  if (!data) return {sections: [], note: translate("node.gateAnalytics.unavailable")};
  const sections: GateTooltipSection[] = [
    {heading: translate("node.gateAnalytics.directionHeading"), rows: [
      {label: translate("node.gateAnalytics.incoming"), count: data.incoming},
      {label: translate("node.gateAnalytics.outgoing"), count: data.outgoing},
    ]},
    {heading: translate("node.gateAnalytics.sourceHeading"), rows: [
      {label: translate("node.gateAnalytics.yaml"), count: data.yaml},
      {label: translate("node.gateAnalytics.body"), count: data.body},
    ]},
  ];
  const rows: GateTooltipRow[] = [];
  /** Show relevant ontology categories using their authored field names. */
  const row = (label: string, count: number): void => {if (count > 0) rows.push({label, count});};
  row(translate("node.gateAnalytics.inferred"), data.inferred);
  for (const {field, count} of data.ontologies.slice(0, MAX_TOOLTIP_ONTOLOGIES)) row(field, count);
  row(translate("node.gateAnalytics.otherOntologies"), data.ontologies.length - MAX_TOOLTIP_ONTOLOGIES);
  row(translate("node.gateAnalytics.folder"), data.folder);
  row(translate("node.gateAnalytics.tag"), data.tag);
  if (rows.length) sections.push({heading: translate("node.gateAnalytics.ontologyHeading"), rows});
  const types: GateTooltipRow[] = [];
  if (role === "left" || role === "peer") types.push(
    {label: translate("role.friend"), count: data.roles.left ?? 0},
    {label: translate("role.previous"), count: data.roles.previous ?? 0},
  );
  if (role === "right" || role === "peer") types.push(
    {label: translate("role.challenger"), count: data.roles.right ?? 0},
    {label: translate("role.next"), count: data.roles.next ?? 0},
  );
  if (types.length) sections.push({heading: translate("node.gateAnalytics.typeHeading"), rows: types});
  return {sections, note: data.partial ? translate("node.gateAnalytics.partial") : undefined};
}

/** Separate sequenced relationships from the other roles represented by a physical gate. */
function relationshipCounts(role: GateAnalyticsRole, stat: GateStat, translate: Translator): string {
  const count = stat.visibleCount;
  if (stat.countUnavailable) return translate("node.gateHostUnavailable");
  const lowerBound = stat.complete === false && !stat.coverage;
  if (!count && lowerBound) return translate("node.gatePartial");
  /** Choose plural forms with the numeric value before marking its displayed lower bound. */
  const countLabel = (key: CountKey, value: number): string => {
    const label = translate(key, {count: value});
    return lowerBound ? label.replace(String(value), `≥${value}`) : label;
  };
  if (role === "parent") return countLabel("node.gateCount.parent", count);
  if (role === "child") return countLabel("node.gateCount.child", count);
  const split = stat.lateralCounts;
  if (count && !split) return countLabel("node.gateCount.peer", count);
  const rows = [];
  if (role !== "right") rows.push(
    countLabel("node.gateCount.previous", split?.previous ?? 0),
    countLabel("node.gateCount.friend", split?.left ?? 0),
  );
  if (role !== "left") rows.push(
    countLabel("node.gateCount.next", split?.next ?? 0),
    countLabel("node.gateCount.challenger", split?.right ?? 0),
  );
  return rows.join("\n");
}

/** Supply accessible badge counts and the existing structural and coverage details. */
export function gateTooltipAttributes(gate: GateSide, role: GateAnalyticsRole, stat: GateStat, options: {
  translate: Translator; kind?: "tag" | "folder"; requireModifier: boolean; retained?: boolean;
}) {
  const {translate, kind, requireModifier, retained} = options;
  const count = relationshipCounts(role, stat, translate);
  const instruction = kind === "tag" ? translate("node.gateTagDisabled", {gate: physicalPositionLabel(gate, translate)})
    : kind === "folder" ? translate(role === "child" ? "node.gateFolderChild" : "moveNode.gate") : "";
  const coverage = stat.countUnavailable ? ""
    : retained || stat.coverage === "cached" ? translate("node.gateCachedCount")
    : stat.coverage === "local" ? translate("node.gateLocalCount")
    : stat.complete === false && stat.visibleCount ? translate("node.gatePartial") : "";
  const detail = [instruction, coverage].filter(Boolean).join("\n");
  const accessible = detail ? `${count}\n${detail}` : count;
  return {
    "aria-label": accessible,
    "data-kplex-control-tooltip": true,
    "data-kplex-gate-tooltip": requireModifier ? count : accessible,
    "data-kplex-tooltip-gate-detail": !requireModifier && detail ? detail : undefined,
    "data-kplex-tooltip-alt-detail": requireModifier && detail ? detail : undefined,
    "data-tooltip-position": gate === "top" ? "bottom" : "top",
  };
}
