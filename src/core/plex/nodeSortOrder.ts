/** Shared order and labels for the dropdown and both native menus. */
export const NODE_SORT_OPTIONS = [
  ["name-asc", "filter.sortNameAsc"], ["name-desc", "filter.sortNameDesc"],
  ["note-type-asc", "filter.sortNoteTypeAsc"], ["note-type-desc", "filter.sortNoteTypeDesc"],
  ["modified-desc", "filter.sortModifiedDesc"], ["modified-asc", "filter.sortModifiedAsc"],
  ["created-desc", "filter.sortCreatedDesc"], ["created-asc", "filter.sortCreatedAsc"],
  ["connections-desc", "filter.sortConnectionsDesc"], ["connections-asc", "filter.sortConnectionsAsc"],
] as const;

export type NodeSortOrder = typeof NODE_SORT_OPTIONS[number][0];

export function sanitizeNodeSortOrder(value: unknown): NodeSortOrder {
  return NODE_SORT_OPTIONS.find(([order]) => order === value)?.[0] ?? "name-asc";
}
