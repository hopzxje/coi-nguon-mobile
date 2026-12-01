import { Person } from './types';

export function clanMembers(people: Person[]) {
  return people.filter((person) => person.inClan);
}

export function generationOf(person: Person, people: Person[]): number {
  const byId = new Map(people.map((item) => [item.id, item]));
  let current = person;
  let generation = 1;
  const seen = new Set([person.id]);
  while (current.lineageParentId) {
    const parent = byId.get(current.lineageParentId);
    if (!parent || seen.has(parent.id)) break;
    generation += 1;
    seen.add(parent.id);
    current = parent;
  }
  return generation;
}

export function firstBranchAncestor(person: Person, people: Person[]): Person | null {
  const byId = new Map(people.map((item) => [item.id, item]));
  let current = person;
  let parent = current.lineageParentId ? byId.get(current.lineageParentId) : undefined;
  const seen = new Set([current.id]);
  while (parent && !seen.has(parent.id)) {
    seen.add(parent.id);
    if (!parent.lineageParentId) return current.id === parent.id ? null : current;
    current = parent;
    parent = current.lineageParentId ? byId.get(current.lineageParentId) : undefined;
  }
  return null;
}

export function descendantsOf(id: string, people: Person[]): Person[] {
  const result: Person[] = [];
  const queue = [id];
  const seen = new Set(queue);
  while (queue.length) {
    const parentId = queue.shift()!;
    for (const child of people.filter((person) => person.inClan && person.lineageParentId === parentId)) {
      if (seen.has(child.id)) continue;
      seen.add(child.id);
      result.push(child);
      queue.push(child.id);
    }
  }
  return result;
}

export const lifeYears = (person: Person) =>
  person.deathYear ? `${person.birthYear || '?'} — ${person.deathYear}` : person.birthYear || '?';

export function normalizeSearch(value: string) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
}
