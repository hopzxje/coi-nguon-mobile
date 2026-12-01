export type Person = {
  id: string;
  name: string;
  gender: 'male' | 'female' | 'other';
  birthYear: string;
  deathYear: string;
  hometown: string;
  biography: string;
  photoUri?: string;
  lineageParentId: string | null;
  otherParentId?: string | null;
  spouseOfId: string | null;
  inClan: boolean;
};

export type Genealogy = {
  clanName: string;
  origin: string;
  people: Person[];
};

export type PersonInput = Omit<Person, 'id'>;
