'use client';

import React, { useState, useEffect } from 'react';

// Types
type Lead = {
  id: number;
  seq_auto: string;
  valor: number;
  infrator: string;
  cnpj_cpf: string;
  municipio: string;
  uf: string;
  status: string;
  data_infracao: string;
  descricao: string;
  block?: 'ALPHA' | 'BETA' | 'GAMMA';
};

export default function Dashboard() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [stats, setStats] = useState({ total: 0, count: 0 });

  useEffect(() => {
    fetchLeads();
  }, []);

  const fetchLeads = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/leads?search=${search}`);
      const data = await res.json();
      setLeads(data.leads || []);
      setStats(data.stats || { total: 0, count: 0 });
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white font-sans selection:bg-green-500 selection:text-black">
      {/* Header */}
      <header className="fixed top-0 w-full z-50 bg-slate-900/80 backdrop-blur-md border-b border-green-500/20">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-green-500 text-2xl animate-pulse">☣</span>
            <h1 className="text-xl font-bold tracking-[0.2em] text-green-500 neon-text">
              BIZZ.IA <span className="text-white opacity-50 text-xs">INTEL</span>
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-2 text-xs text-gray-400">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-ping"></span>
              LIVE DATA: NEON DB
            </div>
            <div className="w-8 h-8 rounded-full bg-green-900/50 flex items-center justify-center border border-green-500/30">
              <span className="text-green-500 text-xs font-bold">A1</span>
            </div>
          </div>
        </div>
      </header>

      <main className="pt-24 pb-12 px-4 max-w-7xl mx-auto">
        {/* KPI Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="p-6 rounded-2xl bg-slate-800/50 border border-slate-700/50 hover:border-green-500/50 transition duration-500 group">
            <p className="text-slate-400 text-xs font-mono uppercase tracking-widest mb-2">Valor Total em Risco</p>
            <h2 className="text-3xl font-bold text-white group-hover:text-green-400 transition">
              {formatCurrency(stats.total)}
            </h2>
          </div>
          <div className="p-6 rounded-2xl bg-slate-800/50 border border-slate-700/50 hover:border-green-500/50 transition duration-500 group">
            <p className="text-slate-400 text-xs font-mono uppercase tracking-widest mb-2">Multas Ativas</p>
            <h2 className="text-3xl font-bold text-white group-hover:text-green-400 transition">
              {stats.count.toLocaleString('pt-BR')}
            </h2>
          </div>
          <div className="p-6 rounded-2xl bg-slate-800/50 border border-slate-700/50 hover:border-green-500/50 transition duration-500 group">
            <p className="text-slate-400 text-xs font-mono uppercase tracking-widest mb-2">Ticket Médio</p>
            <h2 className="text-3xl font-bold text-white group-hover:text-green-400 transition">
              {formatCurrency(stats.total / (stats.count || 1))}
            </h2>
          </div>
        </div>

        {/* Filters */}
        <div className="mb-8 flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <input
              type="text"
              placeholder="Pesquisar Infrator, CNPJ ou Município..."
              className="w-full bg-slate-800 border-none rounded-xl py-4 pl-12 pr-4 text-white placeholder-slate-500 focus:ring-2 focus:ring-green-500/50 transition outline-none"
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && fetchLeads()}
            />
            <span className="absolute left-4 top-4 text-slate-500">🔍</span>
          </div>
          <button
            onClick={fetchLeads}
            className="px-6 py-4 bg-green-500 hover:bg-green-400 text-black font-bold rounded-xl transition duration-300 shadow-[0_0_20px_rgba(34,197,94,0.3)]">
            FILTRAR DADOS
          </button>
        </div>

        {/* Data Table */}
        <div className="bg-slate-800/30 rounded-2xl border border-slate-700/50 overflow-hidden backdrop-blur-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-700/50 bg-slate-800/80">
                  <th className="p-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Infrator</th>
                  <th className="p-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Valor</th>
                  <th className="p-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Local</th>
                  <th className="p-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Data</th>
                  <th className="p-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700/30">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-slate-400 animate-pulse">Carregando inteligência...</td>
                  </tr>
                ) : leads.map((lead) => (
                  <tr key={lead.id} className="hover:bg-green-500/5 transition duration-200 cursor-pointer group">
                    <td className="p-4">
                      <p className="font-bold text-white group-hover:text-green-400 transition">{lead.infrator}</p>
                      <p className="text-xs text-slate-500 font-mono">{lead.cnpj_cpf}</p>
                    </td>
                    <td className="p-4 font-mono text-green-400 font-bold">
                      {formatCurrency(lead.valor)}
                    </td>
                    <td className="p-4 text-sm text-slate-300">
                      {lead.municipio}/{lead.uf}
                    </td>
                    <td className="p-4 text-sm text-slate-400">
                      {lead.data_infracao}
                    </td>
                    <td className="p-4">
                      <span className="px-3 py-1 rounded-full bg-green-900/30 text-green-400 text-xs font-bold border border-green-500/20">
                        {lead.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      <style jsx global>{`
        .neon-text { text-shadow: 0 0 10px rgba(34, 197, 94, 0.5); }
      `}</style>
    </div>
  );
}
