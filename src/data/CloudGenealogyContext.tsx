import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from '@/auth/AuthContext';
import { supabase } from '@/auth/supabase';
import { Account, AddedPerson, GenealogyContext, GenealogyContextValue } from './GenealogyContract';
import { CalendarEvent, Genealogy, PersonInput } from './types';

const emptyGenealogy: Genealogy = { clanName: 'Dòng họ của tôi', origin: '', people: [] };

export function CloudGenealogyProvider({ children }: { children: React.ReactNode }) {
  const { session, ready: authReady } = useAuth();
  const [account, setAccount] = useState<Account | null>(null);
  const [data, setData] = useState<Genealogy>(emptyGenealogy);
  const [ready, setReady] = useState(false);
  const [storageError, setStorageError] = useState<string | null>(null);
  const revision = useRef(0);
  const currentData = useRef(data);
  const queue = useRef<Promise<unknown>>(Promise.resolve());

  const refresh = useCallback(async () => {
    if (!supabase || !session) { setAccount(null); setReady(true); return; }
    setStorageError(null);
    const { data: accountRow, error: accountError } = await supabase.from('accounts')
      .select('user_id,clan_id,username,person_id,role,must_change_password').eq('user_id', session.user.id).maybeSingle();
    if (accountError || !accountRow) {
      setAccount(null);
      setStorageError('Tài khoản này chưa được admin cấp quyền xem gia phả.');
      setReady(true);
      return;
    }
    const nextAccount = accountRow as Account;
    setAccount(nextAccount);
    if (nextAccount.must_change_password) { setReady(true); return; }
    const { data: clan, error: clanError } = await supabase.from('clan_state')
      .select('genealogy,revision').eq('id', nextAccount.clan_id).single();
    if (clanError || !clan || !Array.isArray(clan.genealogy?.people)) {
      setStorageError('Không tải được gia phả từ hệ thống. Vui lòng thử lại.');
      setReady(true);
      return;
    }
    revision.current = clan.revision;
    currentData.current = clan.genealogy as Genealogy;
    setData(clan.genealogy as Genealogy);
    setReady(true);
  }, [session]);

  useEffect(() => {
    if (!authReady) return;
    Promise.resolve().then(refresh).catch(() => { setStorageError('Không kết nối được hệ thống.'); setReady(true); });
  }, [authReady, refresh]);

  const save = useCallback((change: (current: Genealogy) => Genealogy): Promise<void> => {
    const task = queue.current.then(async () => {
      if (!supabase || !account || account.role !== 'admin' || account.must_change_password) throw new Error('Chỉ admin được sửa gia phả.');
      const next = change(currentData.current);
      const { data: nextRevision, error } = await supabase.rpc('save_genealogy', {
        p_clan_id: account.clan_id, p_expected_revision: revision.current, p_genealogy: next,
      });
      if (error) throw new Error(error.message.includes('another device') ? 'Gia phả đã đổi trên thiết bị khác. Hãy tải lại trước khi sửa.' : 'Không lưu được lên hệ thống.');
      revision.current = Number(nextRevision);
      currentData.current = next;
      setData(next);
    });
    queue.current = task.catch(() => {});
    return task;
  }, [account]);

  const value = useMemo<GenealogyContextValue>(() => ({
    data, ready, storageError, cloud: true, account, canEdit: account?.role === 'admin' && !account.must_change_password,
    refresh,
    addPerson: async (input: PersonInput): Promise<AddedPerson> => {
      if (!supabase || !account || account.role !== 'admin') throw new Error('Chỉ admin được thêm người.');
      if (!input.deathYear) {
        if (!/^\d{4}$/.test(input.birthYear)) throw new Error('Cần năm sinh 4 chữ số để tạo tài khoản.');
        await queue.current;
        const { data: result, error } = await supabase.functions.invoke('create-member', { body: { person: input } });
        if (error || !result?.id) throw new Error(result?.error || 'Không tạo được thành viên và tài khoản.');
        await refresh();
        return result as AddedPerson;
      }
      const id = `person-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      await save((current) => ({ ...current, people: [...current.people, { ...input, id }] }));
      return { id };
    },
    updatePerson: async (id, input) => save((current) => ({ ...current, people: current.people.map((person) => person.id === id ? { ...input, id } : person) })),
    updateClan: async (clanName, origin) => save((current) => ({ ...current, clanName, origin })),
    saveCalendarEvent: async (event: CalendarEvent) => save((current) => ({
      ...current,
      events: [...(current.events ?? []).filter((item) => item.id !== event.id), event],
    })),
    deleteCalendarEvent: async (id) => save((current) => ({
      ...current,
      events: (current.events ?? []).filter((item) => item.id !== id),
    })),
  }), [data, ready, storageError, account, refresh, save]);

  return <GenealogyContext.Provider value={value}>{children}</GenealogyContext.Provider>;
}
