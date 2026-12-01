import { Person } from './types';

export const NODE_WIDTH = 178;
export const NODE_HEIGHT = 94;
const HORIZONTAL_GAP = 28;
const VERTICAL_GAP = 86;
const MARGIN = 32;

export type TreeNode = { person: Person; x: number; y: number; depth: number };
export type TreeEdge = { from: TreeNode; to: TreeNode };

export function buildTreeLayout(people: Person[], branchId?: string) {
  const members = people.filter((person) => person.inClan);
  const byId = new Map(members.map((person) => [person.id, person]));
  const children = new Map<string, Person[]>();
  members.forEach((person) => {
    if (person.lineageParentId && byId.has(person.lineageParentId)) {
      children.set(person.lineageParentId, [...(children.get(person.lineageParentId) || []), person]);
    }
  });
  const roots = branchId && byId.has(branchId)
    ? [byId.get(branchId)!]
    : members.filter((person) => !person.lineageParentId || !byId.has(person.lineageParentId));
  const nodes: TreeNode[] = [];
  const edges: TreeEdge[] = [];
  const visited = new Set<string>();
  let leafIndex = 0;
  let maxDepth = 0;

  function place(person: Person, depth: number): TreeNode {
    visited.add(person.id);
    maxDepth = Math.max(depth, maxDepth);
    const childNodes = (children.get(person.id) || []).filter((child) => !visited.has(child.id)).map((child) => place(child, depth + 1));
    let center: number;
    if (childNodes.length) center = (childNodes[0].x + childNodes.at(-1)!.x + NODE_WIDTH) / 2;
    else {
      center = MARGIN + leafIndex * (NODE_WIDTH + HORIZONTAL_GAP) + NODE_WIDTH / 2;
      leafIndex += 1;
    }
    const node = { person, x: center - NODE_WIDTH / 2, y: MARGIN + depth * (NODE_HEIGHT + VERTICAL_GAP), depth };
    nodes.push(node);
    childNodes.forEach((child) => edges.push({ from: node, to: child }));
    return node;
  }

  roots.forEach((person) => { if (!visited.has(person.id)) place(person, 0); });
  // A malformed imported tree should still show its unlinked members.
  members.forEach((person) => { if (!visited.has(person.id) && !branchId) place(person, 0); });
  return {
    nodes, edges,
    width: Math.max(360, MARGIN * 2 + Math.max(1, leafIndex) * (NODE_WIDTH + HORIZONTAL_GAP) - HORIZONTAL_GAP),
    height: MARGIN * 2 + (maxDepth + 1) * NODE_HEIGHT + maxDepth * VERTICAL_GAP,
  };
}
