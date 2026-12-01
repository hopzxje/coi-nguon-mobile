import { createClient } from 'npm:@supabase/supabase-js@2';

const url = Deno.env.get('SUPABASE_URL')!;
const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const publishableKey = Deno.env.get('SUPABASE_ANON_KEY')!;

function reply(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info' },
  });
}

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return reply({});
  if (request.method !== 'POST') return reply({ error: 'Method not allowed' }, 405);
  const token = request.headers.get('Authorization')?.replace(/^Bearer\s+/i, '');
  if (!token) return reply({ error: 'Sign in required' }, 401);
  const client = createClient(url, publishableKey, { auth: { autoRefreshToken: false, persistSession: false } });
  const { data: userData, error: userError } = await client.auth.getUser(token);
  if (userError || !userData.user) return reply({ error: 'Invalid session' }, 401);

  let password: string;
  try { password = (await request.json()).password; } catch { return reply({ error: 'Invalid request' }, 400); }
  if (typeof password !== 'string' || password.length < 8 || password.length > 128 || /^\d+$/.test(password)) {
    return reply({ error: 'Use a password of at least 8 characters, including letters' }, 400);
  }

  const admin = createClient(url, serviceRoleKey, { auth: { autoRefreshToken: false, persistSession: false } });
  const { data: account } = await admin.from('accounts').select('clan_id,person_id').eq('user_id', userData.user.id).single();
  if (!account) return reply({ error: 'Account not found' }, 403);
  const { data: clan } = await admin.from('clan_state').select('genealogy').eq('id', account.clan_id).single();
  const birthYear = clan?.genealogy?.people?.find((person: { id: string }) => person.id === account.person_id)?.birthYear;
  if (birthYear && password === `CN#${birthYear}`) return reply({ error: 'Choose a different password' }, 400);

  const { error: passwordError } = await admin.auth.admin.updateUserById(userData.user.id, { password });
  if (passwordError) return reply({ error: passwordError.message }, 400);
  const { error: accountError } = await admin.from('accounts').update({ must_change_password: false }).eq('user_id', userData.user.id);
  if (accountError) return reply({ error: accountError.message }, 500);
  return reply({ ok: true });
});
