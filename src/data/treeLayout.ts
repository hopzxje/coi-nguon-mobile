import { Person } from './types';

export const NODE_WIDTH = 178;
export const NODE_HEIGHT = 94;
const SPOUSE_GAP = 18;
const FAMILY_GAP = 36;
const VERTICAL_GAP = 90;
const MARGIN = 32;

export type TreeNode = { person: Person; x: number; y: number; depth: number; role: 'member' | 'spouse' };
export type TreeEdge = { id: string; kind: 'lineage' | 'marriage'; fromX: number; fromY: number; toX: number; toY: number };
type Branch = { person: Person; spouses: Person[]; children: Branch[]; groupWidth: number; width: number };

/** The clan chart ends at daughters and their spouses. */
export function chartMembersOf(people: Person[]): Person[] {
  const members = people.filter((person) => person.inClan);
  const byId = new Map(members.map((person) => [person.id, person]));
  const eligibility = new Map<string, boolean>();

  function isVisible(person: Person, visiting = new Set<string>()): boolean {
    if (eligibility.has(person.id)) return eligibility.get(person.id)!;
    if (visiting.has(person.id)) return false;
    visiting.add(person.id);
    const parent = person.lineageParentId ? byId.get(person.lineageParentId) : undefined;
    const visible = !parent || (parent.gender === 'male' && isVisible(parent, visiting));
    visiting.delete(person.id);
    eligibility.set(person.id, visible);
    return visible;
  }

  return members.filter((person) => isVisible(person));
}

export function buildTreeLayout(people: Person[], branchId?: string) {
  const members = chartMembersOf(people);
  const byId = new Map(members.map((person) => [person.id, person]));
  const children = new Map<string, Person[]>();
  const spouses = new Map<string, Person[]>();
  members.forEach((person) => {
    if (person.lineageParentId && byId.has(person.lineageParentId)) {
      children.set(person.lineageParentId, [...(children.get(person.lineageParentId) || []), person]);
    }
  });
  people.filter((person) => !person.inClan && person.spouseOfId && byId.has(person.spouseOfId)).forEach((person) => {
    spouses.set(person.spouseOfId!, [...(spouses.get(person.spouseOfId!) || []), person]);
  });

  const visited = new Set<string>();
  function makeBranch(person: Person): Branch {
    visited.add(person.id);
    const spouseList = spouses.get(person.id) || [];
    const childBranches = (children.get(person.id) || []).filter((child) => !visited.has(child.id)).map(makeBranch);
    const groupWidth = NODE_WIDTH + spouseList.length * (NODE_WIDTH + SPOUSE_GAP);
    const childWidth = childBranches.reduce((sum, child) => sum + child.width, 0) + Math.max(0, childBranches.length - 1) * FAMILY_GAP;
    return { person, spouses: spouseList, children: childBranches, groupWidth, width: Math.max(groupWidth, childWidth) };
  }

  const rootPeople = branchId
    ? (byId.has(branchId) ? [byId.get(branchId)!] : [])
    : members.filter((person) => !person.lineageParentId || !byId.has(person.lineageParentId));
  const branches = rootPeople.filter((person) => !visited.has(person.id)).map(makeBranch);
  if (!branchId) members.filter((person) => !visited.has(person.id)).forEach((person) => branches.push(makeBranch(person)));

  const nodes: TreeNode[] = [];
  const edges: TreeEdge[] = [];
  let maxDepth = 0;
  function place(branch: Branch, left: number, depth: number): TreeNode {
    maxDepth = Math.max(maxDepth, depth);
    const y = MARGIN + depth * (NODE_HEIGHT + VERTICAL_GAP);
    const groupLeft = left + (branch.width - branch.groupWidth) / 2;
    const memberNode: TreeNode = { person: branch.person, x: groupLeft, y, depth, role: 'member' };
    nodes.push(memberNode);
    const spouseNodes = branch.spouses.map((person, index): TreeNode => {
      const node: TreeNode = { person, x: groupLeft + NODE_WIDTH + SPOUSE_GAP + index * (NODE_WIDTH + SPOUSE_GAP), y, depth, role: 'spouse' };
      nodes.push(node);
      if (index === 0) edges.push({ id: `marriage-${branch.person.id}-${person.id}`, kind: 'marriage', fromX: memberNode.x + NODE_WIDTH, fromY: y + NODE_HEIGHT / 2, toX: node.x, toY: y + NODE_HEIGHT / 2 });
      return node;
    });
    const childrenWidth = branch.children.reduce((sum, child) => sum + child.width, 0) + Math.max(0, branch.children.length - 1) * FAMILY_GAP;
    let childLeft = left + (branch.width - childrenWidth) / 2;
    branch.children.forEach((child) => {
      const childNode = place(child, childLeft, depth + 1);
      const partner = spouseNodes.length === 1 || child.person.otherParentId === spouseNodes[0]?.person.id ? spouseNodes[0] : undefined;
      edges.push({
        id: `lineage-${branch.person.id}-${child.person.id}`, kind: 'lineage',
        fromX: partner ? (memberNode.x + NODE_WIDTH + partner.x) / 2 : memberNode.x + NODE_WIDTH / 2,
        fromY: partner ? y + NODE_HEIGHT / 2 : y + NODE_HEIGHT,
        toX: childNode.x + NODE_WIDTH / 2, toY: childNode.y,
      });
      childLeft += child.width + FAMILY_GAP;
    });
    return memberNode;
  }

  let left = MARGIN;
  branches.forEach((branch) => { place(branch, left, 0); left += branch.width + FAMILY_GAP; });
  const contentWidth = branches.reduce((sum, branch) => sum + branch.width, 0) + Math.max(0, branches.length - 1) * FAMILY_GAP;
  return {
    nodes, edges, memberCount: nodes.filter((node) => node.role === 'member').length,
    width: Math.max(360, contentWidth + MARGIN * 2),
    height: MARGIN * 2 + (maxDepth + 1) * NODE_HEIGHT + maxDepth * VERTICAL_GAP,
  };
}
