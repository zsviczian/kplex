/** Canonical vault-relative rules. A coordinate covers itself and any descendants. */
export function normalizeNeverIndexPaths(input: unknown): string[] {
  if (typeof input !== "string" && !Array.isArray(input)) return [];
  const values: unknown[] = typeof input === "string" ? input.split(/\r?\n/) : input;
  const paths = new Set<string>();
  for (const value of values) {
    if (typeof value !== "string") continue;
    const path = value.trim().replaceAll("\\", "/").replace(/^\/+|\/+$/g, "");
    if (path === "" && value.trim() === "/") {paths.add("/"); continue;}
    if (!path || path.split("/").some(part => !part || part === "." || part === "..") || /^[a-z]+:/i.test(path)) continue;
    paths.add(path);
  }
  return [...paths].sort();
}

/** Build an exact, case-sensitive rule matcher once per effective settings change. */
export function neverIndexMatcher(paths: readonly string[]): (path: string) => boolean {
  const excluded = new Set(paths);
  if (!excluded.size) return () => true;
  if (excluded.has("/")) return path => path === "/" || path === "";
  return path => {
    let candidate = path;
    for (;;) {
      if (excluded.has(candidate)) return false;
      const separator = candidate.lastIndexOf("/");
      if (separator < 0) return true;
      candidate = candidate.slice(0, separator);
    }
  };
}
