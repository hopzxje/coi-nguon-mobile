import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useContext, useEffect, useMemo, useState } from 'react';
import { useOptionalAuth } from '@/auth/AuthContext';
import { cloudConfigured } from '@/auth/supabase';
import { CloudGenealogyProvider } from './CloudGenealogyContext';
import { sampleGenealogy } from './sample';
import { Genealogy } from './types';
import { GenealogyContext, GenealogyContextValue } from './GenealogyContract';

const STORAGE_KEY = 'coi-nguon-genealogy-v1';

export function GenealogyProvider({ children }: { children: React.ReactNode }) {
  const auth = useOptionalAuth();
  if (cloudConfigured && auth) return <CloudGenealogyProvider>{children}</CloudGenealogyProvider>;
  return <LocalGenealogyProvider>{children}</LocalGenealogyProvider>;
}

function LocalGenealogyProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<Genealogy>(sampleGenealogy);
  const [ready, setReady] = useState(false);
  const [storageError, setStorageError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(STORAGE_KEY)
      .then((stored) => {
        if (!active || !stored) return;
        const parsed = JSON.parse(stored) as Genealogy;
        if (Array.isArray(parsed.people) && typeof parsed.clanName === 'string') setData(parsed);
      })
      .catch(() => { if (active) setStorageError('Không đọc được dữ liệu đã lưu trên máy.'); })
      .finally(() => { if (active) setReady(true); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!ready) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data)).catch(() =>
      setStorageError('Không lưu được thay đổi trên máy. Vui lòng thử lại.'),
    );
  }, [data, ready]);

  const value = useMemo<GenealogyContextValue>(() => ({
    data, ready, storageError, cloud: false, account: null, canEdit: true,
    refresh: async () => {},
    addPerson: async (input) => {
      const id = `person-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      setData((current) => ({ ...current, people: [...current.people, { ...input, id }] }));
      return { id };
    },
    updatePerson: async (id, input) => { setData((current) => ({
      ...current,
      people: current.people.map((person) => person.id === id ? { ...input, id } : person),
    })); },
    updateClan: async (clanName, origin) => { setData((current) => ({ ...current, clanName, origin })); },
    resetSample: async () => { setData(sampleGenealogy); },
    startFresh: async () => { setData({ clanName: 'Dòng họ của tôi', origin: '', people: [] }); },
  }), [data, ready, storageError]);

  return <GenealogyContext.Provider value={value}>{children}</GenealogyContext.Provider>;
}

export function useGenealogy() {
  const context = useContext(GenealogyContext);
  if (!context) throw new Error('GenealogyProvider is missing');
  return context;
}
