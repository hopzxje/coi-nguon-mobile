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

  const authClient = createClient(url, publishableKey, { auth: { autoRefreshToken: false, persistSession: false } });
  const { data: userData, error: userError } = await authClient.auth.getUser(token);
  if (userError || !userData.user) return reply({ error: 'Invalid session' }, 401);

  const admin = createClient(url, serviceRoleKey, { auth: { autoRefreshToken: false, persistSession: false } });
  const { data: owner, error: ownerError } = await admin.from('accounts')
    .select('clan_id,role,must_change_password').eq('user_id', userData.user.id).single();
  if (ownerError || owner?.role !== 'admin' || owner.must_change_password) return reply({ error: 'Admin access required' }, 403);

  let body: { action?: unknown; userId?: unknown };
  try { body = await request.json(); } catch { return reply({ error: 'Invalid request body' }, 400); }

  if (body.action === 'list') {
    const { data: accounts, error } = await admin.from('accounts')
      .select('user_id,username,person_id,role,must_change_password,created_at')
      .eq('clan_id', owner.clan_id).order('created_at', { ascending: false }).limit(1000);
    if (error) return reply({ error: 'Cannot load accounts' }, 500);
    return reply({ accounts });
  }

  if (body.action === 'reset-password') {
    if (typeof body.userId !== 'string' || !/^[0-9a-f-]{36}$/i.test(body.userId)) return reply({ error: 'Invalid user ID' }, 400);
    const { data: target, error: targetError } = await admin.from('accounts')
      .select('user_id,username,person_id,role').eq('clan_id', owner.clan_id).eq('user_id', body.userId).maybeSingle();
    if (targetError || !target || target.role !== 'member' || !target.person_id) return reply({ error: 'Member account not found' }, 404);
    const { data: clan, error: clanError } = await admin.from('clan_state').select('genealogy').eq('id', owner.clan_id).single();
    if (clanError || !clan) return reply({ error: 'Cannot load clan' }, 500);
    const person = clan.genealogy?.people?.find((item: { id?: string }) => item.id === target.person_id);
    if (!person || !/^\d{4}$/.test(person.birthYear ?? '') || person.deathYear) return reply({ error: 'No valid birth year for this member' }, 400);
    const { error: passwordError } = await admin.auth.admin.updateUserById(target.user_id, { password: `CN#${person.birthYear}` });
    if (passwordError) return reply({ error: 'Cannot reset password' }, 500);
    const { error: updateError } = await admin.from('accounts').update({ must_change_password: true })
      .eq('clan_id', owner.clan_id).eq('user_id', target.user_id);
    if (updateError) return reply({ error: 'Password reset, but account status could not be updated. Contact support.' }, 500);
    return reply({ ok: true, username: target.username, temporaryPassword: person.birthYear });
  }

  return reply({ error: 'Unknown action' }, 400);
});
