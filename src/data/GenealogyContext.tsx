import React, { useContext } from 'react';
import { CloudGenealogyProvider } from './CloudGenealogyContext';
import { GenealogyContext } from './GenealogyContract';

export function GenealogyProvider({ children }: { children: React.ReactNode }) {
  return <CloudGenealogyProvider>{children}</CloudGenealogyProvider>;
}

export function useGenealogy() {
  const context = useContext(GenealogyContext);
  if (!context) throw new Error('GenealogyProvider is missing');
  return context;
}
