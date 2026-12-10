/** Bounded native workspace pointers for Elastic Canvas. Document contents live in the file or draft store. */
export type ElasticWorkspaceIntent = Readonly<{path?: string; draft?: string}>;

/** Decode the pointer without opening a native file or allocating an exploration. */
export function elasticWorkspaceIntent(content: unknown): ElasticWorkspaceIntent {
  if (typeof content !== "object" || content === null) return {};
  const path: unknown = Reflect.get(content, "path"), draft: unknown = Reflect.get(content, "draft");
  return {path: typeof path === "string" && path.length <= 2048 && path.toLowerCase().endsWith(".canvas") ? path : undefined,
    draft: typeof draft === "string" && /^[a-f0-9-]{36}$/i.test(draft) ? draft : undefined};
}
