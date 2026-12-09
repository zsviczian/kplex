/** One mounted document's interaction capabilities for the shared Plex graph and host menus. */
import type {Menu} from "obsidian";
import type {Role} from "../../../core/graph/relations";
import type {ViewPoint, ViewRect} from "../../../core/plex/views/contracts";
import type {ElasticProjectionInput} from "../../../core/plex/views/elastic/definition";
import type {GraphPage, PositionedEdge, PositionedNode} from "../../../types";

/** Started from an exact occurrence; preview never calls the document owner. */
export type PlexSpatialMove = Readonly<{
  weights: ReadonlyMap<string, number>;
  commit: (delta: ViewPoint) => void;
}>;

/** Host effects stay with the captured document owner; the renderer supplies measured geometry and inputs. */
export type ElasticGraphPort = Readonly<{
  documentKey: string;
  projection: (bounds?: ViewRect, selected?: string) => ElasticProjectionInput;
  page?: (identity: string) => GraphPage | undefined;
  contentBounds?: () => ViewRect | undefined;
  measurements?: (rows: ReadonlyMap<string, Readonly<{width: number; height: number}>>) => void;
  isAnchored?: (occurrenceId: string) => boolean;
  startMove: (occurrenceId: string, single: boolean) => PlexSpatialMove | null;
  setMovementPending?: (pending: boolean) => void;
  readOnly: boolean;
  isEditable?: () => boolean;
  alwaysShowGates?: boolean;
  labels: Readonly<{exportHandle: string; expand: string; collapse: string; expandRole: string; loadMore?: (remaining: number) => string}>;
  toggle: (occurrenceId: string, role?: Role, options?: Readonly<{prepareAttentionRemoval?: () => Promise<boolean>; loadMore?: boolean}>) => void;
  admit: (page: GraphPage, point: ViewPoint, parent?: string, role?: Role) => void;
  admitUrl?: (raw: string, point: ViewPoint) => void;
  nodeMenu?: (menu: Menu, node: PositionedNode, current: () => boolean) => void;
  edgeMenu?: (menu: Menu, edge: PositionedEdge, current: () => boolean) => void;
  canvasMenu?: (menu: Menu) => void;
}>;
