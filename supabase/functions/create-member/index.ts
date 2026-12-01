import { createClient } from 'npm:@supabase/supabase-js@2';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const PUBLISHABLE_KEY = Deno.env.get('SUPABASE_ANON_KEY')!;
const EMAIL_DOMAIN = 'members.example.com';

type PersonInput = {
  name: string; gender: 'male' | 'female' | 'other'; birthYear: string;
  deathYear: string; hometown: string; biography: string; photoUri?: string;
  lineageParentId: string | null; otherParentId?: string | null;
  spouseOfId: string | null; inClan: boolean;
};

function usernameBase(name: string, birthYear: string) {
  return `${name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase().replace(/[^a-z0-9]/g, '')}${birthYear}`;
}

function response(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info' },
  });
}

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return response({}, 200);
  if (request.method !== 'POST') return response({ error: 'Method not allowed' }, 405);
  const token = request.headers.get('Authorization')?.replace(/^Bearer\s+/i, '');
  if (!token) return response({ error: 'Sign in required' }, 401);

  const admin = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, { auth: { autoRefreshToken: false, persistSession: false } });
  const client = createClient(SUPABASE_URL, PUBLISHABLE_KEY, { auth: { autoRefreshToken: false, persistSession: false }, global: { headers: { Authorization: `Bearer ${token}` } } });
  const { data: userData, error: userError } = await client.auth.getUser(token);
  if (userError || !userData.user) return response({ error: 'Invalid session' }, 401);

  const { data: owner, error: ownerError } = await admin.from('accounts').select('clan_id,role,must_change_password').eq('user_id', userData.user.id).single();
  if (ownerError || owner?.role !== 'admin' || owner.must_change_password) return response({ error: 'Admin access required' }, 403);

  let person: PersonInput;
  try { person = (await request.json()).person; } catch { return response({ error: 'Invalid request body' }, 400); }
  if (!person || typeof person.name !== 'string' || !person.name.trim() || !/^\d{4}$/.test(person.birthYear) || person.deathYear || typeof person.inClan !== 'boolean') {
    return response({ error: 'A living person with a four-digit birth year is required' }, 400);
  }

  const base = usernameBase(person.name.trim(), person.birthYear);
  if (!base || base.length > 70) return response({ error: 'Invalid name' }, 400);

  let username = base;
  for (let suffix = 2; suffix < 1000; suffix++) {
    const { data: existing } = await admin.from('accounts').select('user_id').eq('username', username).maybeSingle();
    if (!existing) break;
    username = `${base}${suffix}`;
  }

  const { data: created, error: createError } = await admin.auth.admin.createUser({
    email: `${username}@${EMAIL_DOMAIN}`,
    password: `CN#${person.birthYear}`,
    email_confirm: true,
  });
  if (createError || !created.user) return response({ error: createError?.message || 'Cannot create account' }, 409);

  const personId = crypto.randomUUID();
  const { error: accountError } = await admin.from('accounts').insert({
    user_id: created.user.id, clan_id: owner.clan_id, username, person_id: personId,
    role: 'member', must_change_password: true,
  });
  if (accountError) {
    await admin.auth.admin.deleteUser(created.user.id);
    return response({ error: accountError.message }, 409);
  }

  // The auth user and genealogy document live in separate services. Roll back the user if saving the person fails.
  const safePerson = { ...person, id: personId, photoUri: person.photoUri?.startsWith('https://') ? person.photoUri : '' };
  let saved = false;
  for (let attempt = 0; attempt < 3; attempt++) {
    const { data: clan, error: loadError } = await admin.from('clan_state').select('genealogy,revision').eq('id', owner.clan_id).single();
    if (loadError || !clan || !Array.isArray(clan.genealogy?.people)) break;
    const genealogy = { ...clan.genealogy, people: [...clan.genealogy.people, safePerson] };
    const { data: updated, error: saveError } = await admin.from('clan_state')
      .update({ genealogy, revision: clan.revision + 1 })
      .eq('id', owner.clan_id).eq('revision', clan.revision).select('revision').maybeSingle();
    if (!saveError && updated) { saved = true; break; }
  }
  if (!saved) {
    await admin.auth.admin.deleteUser(created.user.id);
    return response({ error: 'Cannot save the person; try again' }, 409);
  }
  return response({ id: personId, username, temporaryPassword: person.birthYear });
});
