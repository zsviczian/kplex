/** One mounted document's interaction capabilities for the shared Plex graph and host menus. */
import type {Menu} from "obsidian";
import type {Role} from "../../../core/graph/relations";
import type {PhysicalPort, ViewPoint, ViewRect} from "../../../core/plex/views/contracts";
import type {ElasticProjectionInput} from "../../../core/plex/views/elastic/definition";
import type {ElasticMovementConnections, ElasticMovementDepth} from "../../../core/plex/views/elastic/document";
import type {GraphPage, PositionedEdge, PositionedNode} from "../../../types";

/** Started from an exact occurrence; preview never calls the document owner. */
export type PlexSpatialMove = Readonly<{
  weights: ReadonlyMap<string, number>;
  commit: (delta: ViewPoint) => void;
}>;

/** Host effects stay with the captured document owner; the renderer supplies measured geometry and inputs. */
export type ElasticGraphPort = Readonly<{
  documentKey: string;
  projection: (bounds?: ViewRect, selected?: string, accepts?: (page: GraphPage) => boolean) => ElasticProjectionInput;
  page?: (identity: string) => GraphPage | undefined;
  contentBounds?: () => ViewRect | undefined;
  measurements?: (rows: ReadonlyMap<string, Readonly<{width: number; height: number}>>) => void;
  isAnchored?: (occurrenceId: string) => boolean;
  startMove: (occurrenceId: string, depth: ElasticMovementDepth, connections?: ElasticMovementConnections,
    selected?: ReadonlySet<string>) => PlexSpatialMove | null;
  setMovementPending?: (pending: boolean) => void;
  readOnly: boolean;
  isEditable?: () => boolean;
  alwaysShowGates?: boolean;
  editingTextCard?: string;
  textEditorWritable?: boolean;
  textSourcePath?: string;
  editTextCard?: (id: string | undefined) => void;
  changeTextCard?: (id: string, value: string) => void;
  foldTextCard?: (id: string, folded: boolean) => void;
  resizeTextCard?: (id: string, bounds: ViewRect) => void;
  textCardMaximumSize?: number;
  connectCards?: (from: string, to: string, fromSide: PhysicalPort, toSide?: PhysicalPort) => void;
  textCardMenu?: (menu: Menu, id: string, current: () => boolean) => void;
  labels: Readonly<{exportHandle: string; expand: string; collapse: string; expandRole: string}>;
  toggle: (occurrenceId: string, role?: Role, options?: Readonly<{prepareAttentionRemoval?: () => Promise<boolean>; loadMore?: boolean;
    accepts?: (page: GraphPage) => boolean}>) => void;
  admit: (page: GraphPage, point: ViewPoint, parent?: string, role?: Role) => void;
  admitUrl?: (raw: string, point: ViewPoint) => void;
  nodeMenu?: (menu: Menu, node: PositionedNode, current: () => boolean) => void;
  edgeMenu?: (menu: Menu, edge: PositionedEdge, current: () => boolean) => void;
  canvasMenu?: (menu: Menu) => void;
}>;
