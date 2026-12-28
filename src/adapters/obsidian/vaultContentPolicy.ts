import type {App} from "obsidian";

/** A vault-local capability owned by the active K-Plex instance. Native Obsidian callers are independent. */
type WritePolicy = {reason: () => string | null; retiredReason: () => string; revision: number};
const writePolicies = new WeakMap<App, WritePolicy>();

/** Bind the current reason at composition, and release only this instance's registration. */
export function registerVaultContentPolicy(app: App, reason: () => string | null, retiredReason = () => "Vault write policy changed"): () => void {
  const policy = {reason, retiredReason, revision: 0};
  writePolicies.set(app, policy);
  return () => {if (writePolicies.get(app) === policy) writePolicies.delete(app);};
}

/** Return the localized reason an unstarted K-Plex vault edit cannot proceed. */
export function vaultContentBlock(app: App): string | null {
  return writePolicies.get(app)?.reason() ?? null;
}

/** Recheck immediately before a native write and inside awaited host mutation callbacks. */
export function assertVaultContentWritable(app: App): void {
  const reason = vaultContentBlock(app);
  if (reason) throw new Error(reason);
}

/** A settings change invalidates operations captured before it, even if the user switches back. */
export function advanceVaultContentPolicy(app: App): void {
  const policy = writePolicies.get(app);
  if (policy) policy.revision++;
}

/** Capture native write authority and recheck it at every deferred commit boundary. */
export function captureVaultContentWrite(app: App): () => void {
  assertVaultContentWritable(app);
  const policy = writePolicies.get(app), revision = policy?.revision;
  return () => {
    assertVaultContentWritable(app);
    if (policy && (writePolicies.get(app) !== policy || policy.revision !== revision)) throw new Error(policy.retiredReason());
  };
}
