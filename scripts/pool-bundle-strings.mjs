/**
 * Share frequently repeated string literals in the final CommonJS bundle.
 * The JavaScript and every pooled value remain readable to release tooling.
 */
import {parse} from "acorn";

const nameCharacters = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
const nameLength = 3;
// Keep the declaration table small and leave infrequent literals beside their consumers.
const minimumSaving = 80;
const scannerCalls = new Set([
  "require", "import", "eval", "Function", "Worker", "SharedWorker",
  "createEl", "createElement", "createElementNS", "createScript", "createScriptURL",
]);

/** Traverse the ESTree nodes while allowing a caller to skip an entire subtree. */
function walk(node, visit, parent) {
  if (!node?.type || visit(node, parent) === false) return;
  for (const value of Object.values(node)) {
    if (Array.isArray(value)) {
      for (const child of value) walk(child, visit, node);
    } else if (typeof value === "object") {
      walk(value, visit, node);
    }
  }
}

/** Return the static member name of either dotted or quoted member access. */
function memberName(node) {
  if (node.type !== "MemberExpression") return undefined;
  return node.computed ? node.property.value : node.property.name;
}

/** Return the declared name of a function or its immediately enclosing binding. */
function functionName(node, parent) {
  if (node.type === "FunctionDeclaration") return node.id?.name;
  if (node.type !== "FunctionExpression" && node.type !== "ArrowFunctionExpression") return undefined;
  if (parent?.type === "VariableDeclarator" && parent.init === node) return parent.id.name;
  if (parent?.type === "AssignmentExpression" && parent.right === node) return parent.left.name;
  return node.id?.name;
}

/** Retain a literal where changing it can affect syntax or static analysis. */
function keepLiteral(node, parent) {
  return parent?.key === node || parent?.property === node || parent?.source === node
    || parent?.type === "ExpressionStatement"
    // Deleting an identifier differs from deleting a literal, even in non-strict code.
    || (parent?.type === "UnaryExpression" && parent.operator === "delete");
}

/** Allocate a short identifier unused anywhere in the original syntax tree. */
function* poolNames(usedNames) {
  for (const first of nameCharacters) {
    for (const second of nameCharacters) {
      const name = "$" + first + second;
      if (!usedNames.has(name)) yield name;
    }
  }
}

/** Pool valuable literal groups after minification, with CommonJS names and directives intact. */
export function poolBundleStrings(source, buildId) {
  const tree = parse(source, {ecmaVersion: "latest", allowReturnOutsideFunction: true});
  const insertionPoint = tree.body.find(node => node.directive === undefined)?.start;
  if (insertionPoint === undefined) return source;

  const usedNames = new Set();
  const serializedFunctions = new Set();
  const serializedExpressions = new Set();
  let canPool = true;
  walk(tree, (node) => {
    if (node.type === "Identifier") usedNames.add(node.name);
    // A dynamic scope can shadow the generated names without spelling them in this bundle.
    if (node.type === "WithStatement" || (node.type === "CallExpression" && node.callee.name === "eval")) {
      canPool = false;
    }
    if (memberName(node) === "toString") {
      // MetadataParser serializes its parser into a worker with no access to the bundle scope.
      if (node.object.type === "Identifier") serializedFunctions.add(node.object.name);
      else serializedExpressions.add(node.object);
    }
  });
  if (!canPool) return source;

  const groups = new Map();
  const releaseVersion = buildId?.split("+", 1)[0];
  walk(tree, (node, parent) => {
    if (serializedExpressions.has(node) || serializedFunctions.has(functionName(node, parent))) return false;
    if ((node.type === "CallExpression" || node.type === "NewExpression")
      && scannerCalls.has(node.callee.name ?? memberName(node.callee))) return false;
    if (node.type !== "Literal" || typeof node.value !== "string" || keepLiteral(node, parent)) return;
    // Publishing the same revision as a local build must only change its public build identity.
    if (releaseVersion && node.value.includes(releaseVersion)) return;
    if (node.raw.length < 8) return;

    // Operators and keywords may touch a quote in minified code. An identifier needs a boundary.
    const leadingSpace = /[\p{ID_Continue}$\\]$/u.test(source.slice(Math.max(0, node.start - 2), node.start));
    const trailingSpace = /^[\p{ID_Continue}$\\]/u.test(source.slice(node.end, node.end + 2));
    const group = groups.get(node.raw) ?? [];
    group.push({start: node.start, end: node.end, leadingSpace, trailingSpace});
    groups.set(node.raw, group);
  });

  const ranked = [];
  for (const [literal, occurrences] of groups) {
    const literalBytes = Buffer.byteLength(literal);
    const spaces = occurrences.reduce((total, entry) => total + Number(entry.leadingSpace) + Number(entry.trailingSpace), 0);
    const saving = (literalBytes - nameLength) * occurrences.length - spaces - literalBytes - nameLength - 2;
    if (saving >= minimumSaving) ranked.push({literal, occurrences, saving});
  }
  ranked.sort((a, b) => b.saving - a.saving);
  if (!ranked.length) return source;

  const names = poolNames(usedNames);
  const declarations = [];
  const edits = [];
  for (const {literal, occurrences} of ranked) {
    const {value: name, done} = names.next();
    if (done) break;
    declarations.push(name + "=" + literal);
    for (const {start, end, leadingSpace, trailingSpace} of occurrences) {
      edits.push({start, end, replacement: (leadingSpace ? " " : "") + name + (trailingSpace ? " " : "")});
    }
  }
  if (!declarations.length) return source;

  edits.sort((a, b) => a.start - b.start);
  const parts = [source.slice(0, insertionPoint), "const ", declarations.join(","), ";"];
  let cursor = insertionPoint;
  for (const {start, end, replacement} of edits) {
    parts.push(source.slice(cursor, start), replacement);
    cursor = end;
  }
  parts.push(source.slice(cursor));
  return parts.join("");
}
