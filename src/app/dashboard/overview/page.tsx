'use client';

import { useQuery } from '@tanstack/react-query';
import { formatCurrency } from '@/lib/format';
import { CATEGORIES, CATEGORY_COLORS, INFRA_NOTES } from '@/lib/protocols';
import { fetchDashboardData } from '@/lib/client-loader';
import type { DashboardData } from '@/lib/defillama';
import { useState, useMemo } from 'react';
import {
  BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';

// ── Data hook — fetches directly from DeFi Llama client-side ──
function useTvlData() {
  return useQuery<DashboardData>({
    queryKey: ['tvl-data'],
    queryFn: fetchDashboardData,
    refetchInterval: 5 * 60 * 1000,
  });
}

// ── Chart palette ──
const CHAIN_COLORS = [
  '#5B7FFF', '#10B981', '#F59E0B', '#FF6B35', '#EC4899', '#00D4FF',
  '#B44AFF', '#FF4444', '#14b8a6', '#84cc16', '#6366F1', '#f43f5e',
  '#0ea5e9', '#d946ef', '#fb923c',
];

// ── Overview page ──
export default function OverviewPage() {
  const { data, isLoading, error, dataUpdatedAt } = useTvlData();
  const [filter, setFilter] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [sortKey, setSortKey] = useState<string>('tvl');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [activeTab, setActiveTab] = useState<'table' | 'chains'>('table');

  const filtered = useMemo(() => {
    if (!data) return [];
    let list = data.protocols;
    if (filter !== 'all') list = list.filter(p => p.category === filter);
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(p =>
        p.name.toLowerCase().includes(q) ||
        p.sub.toLowerCase().includes(q) ||
        p.chains.some(c => c.toLowerCase().includes(q))
      );
    }
    const mult = sortDir === 'desc' ? -1 : 1;
    return [...list].sort((a, b) => {
      const va = (a as any)[sortKey] ?? -Infinity;
      const vb = (b as any)[sortKey] ?? -Infinity;
      if (typeof va === 'string') return mult * va.localeCompare(vb);
      return mult * (va - vb);
    });
  }, [data, filter, search, sortKey, sortDir]);

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map(i => (
          <div key={i} className="tui-panel">
            <div className="tui-panel-header">
              <div className="skeleton h-3 w-32" />
            </div>
            <div className="p-5"><div className="skeleton h-48 w-full" /></div>
          </div>
        ))}
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="tui-panel">
        <div className="tui-panel-header">
          <span className="tui-panel-title">Error</span>
        </div>
        <div className="p-5 text-center" style={{ color: 'var(--accent-red)' }}>
          Failed to load TVL data. Check network connection.
        </div>
      </div>
    );
  }

  // Category pie chart data
  const categoryData = Object.entries(data.categoryTvls)
    .sort((a, b) => b[1] - a[1])
    .map(([name, value]) => ({ name, value }));

  // Chain bar chart data (top 15)
  const chainData = Object.entries(data.chainTvls)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 15)
    .map(([name, value]) => ({ name, value }));

  // Protocol bar chart (top 20 from filtered view)
  const protocolBarData = filtered.slice(0, 20).map(p => ({
    name: p.name,
    tvl: p.tvl,
    fill: CATEGORY_COLORS[p.category] || 'var(--chart-1)',
  }));

  function handleSort(key: string) {
    if (sortKey === key) setSortDir(d => d === 'desc' ? 'asc' : 'desc');
    else { setSortKey(key); setSortDir('desc'); }
  }

  const sortIndicator = (key: string) =>
    sortKey === key ? (sortDir === 'desc' ? ' ▼' : ' ▲') : '';

  return (
    <div className="space-y-4">
      {/* ── Metric Cards ── */}
      <div className="tui-panel">
        <div className="tui-panel-header">
          <span className="tui-panel-title">Portfolio Overview</span>
          <span className="tui-panel-badge">
            {dataUpdatedAt ? new Date(dataUpdatedAt).toLocaleTimeString() : ''}
          </span>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4">
          <MetricCell label="Total TVL" value={formatCurrency(data.totalTvl)} />
          <MetricCell label="Protocols" value={String(data.protocols.length)} />
          <MetricCell
            label="Top Chain"
            value={Object.entries(data.chainTvls).sort((a, b) => b[1] - a[1])[0]?.[0] ?? '—'}
            sub={formatCurrency(Object.entries(data.chainTvls).sort((a, b) => b[1] - a[1])[0]?.[1])}
          />
          <MetricCell
            label="Top Protocol"
            value={data.protocols[0]?.name ?? '—'}
            sub={formatCurrency(data.protocols[0]?.tvl)}
            noBorder
          />
        </div>
      </div>

      {/* ── Charts Row ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Category Pie */}
        <div className="tui-panel">
          <div className="tui-panel-header">
            <span className="tui-panel-title">TVL by Category</span>
          </div>
          <div className="p-4" style={{ height: 300 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  dataKey="value"
                  stroke="none"
                >
                  {categoryData.map((entry, i) => (
                    <Cell key={entry.name} fill={CATEGORY_COLORS[entry.name] || CHAIN_COLORS[i]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) => formatCurrency(Number(value))}
                  contentStyle={{ background: '#111318', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 4, fontSize: 12 }}
                  itemStyle={{ color: '#E0E0E0' }}
                />
                <Legend
                  wrapperStyle={{ fontSize: 11, color: '#6B7280' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chain Bar */}
        <div className="tui-panel">
          <div className="tui-panel-header">
            <span className="tui-panel-title">TVL by Chain (Top 15)</span>
          </div>
          <div className="p-4" style={{ height: 300 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chainData} layout="vertical" margin={{ left: 60 }}>
                <XAxis
                  type="number"
                  tickFormatter={(v: number) => formatCurrency(v)}
                  tick={{ fill: '#6B7280', fontSize: 10 }}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  tick={{ fill: '#E0E0E0', fontSize: 11 }}
                  width={55}
                />
                <Tooltip
                  formatter={(value) => formatCurrency(Number(value))}
                  contentStyle={{ background: '#111318', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 4, fontSize: 12 }}
                  itemStyle={{ color: '#E0E0E0' }}
                />
                <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                  {chainData.map((_, i) => (
                    <Cell key={i} fill={CHAIN_COLORS[i % CHAIN_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* ── Protocol Distribution Chart ── */}
      <div className="tui-panel">
        <div className="tui-panel-header">
          <span className="tui-panel-title">Protocol TVL Distribution</span>
        </div>
        <div className="p-4" style={{ height: 350 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={protocolBarData}>
              <XAxis
                dataKey="name"
                tick={{ fill: '#6B7280', fontSize: 10 }}
                angle={-35}
                textAnchor="end"
                height={70}
              />
              <YAxis
                tickFormatter={(v: number) => formatCurrency(v)}
                tick={{ fill: '#6B7280', fontSize: 10 }}
              />
              <Tooltip
                formatter={(value) => formatCurrency(Number(value))}
                contentStyle={{ background: '#111318', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 4, fontSize: 12 }}
                itemStyle={{ color: '#E0E0E0' }}
              />
              <Bar dataKey="tvl" radius={[4, 4, 0, 0]}>
                {protocolBarData.map((entry, i) => (
                  <Cell key={i} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ── Filters ── */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          className={`chain-badge ${filter === 'all' ? 'active' : ''}`}
          onClick={() => setFilter('all')}
        >
          All
        </button>
        {CATEGORIES.map(cat => (
          <button
            key={cat}
            className={`chain-badge ${filter === cat ? 'active' : ''}`}
            onClick={() => setFilter(cat)}
          >
            {cat}
          </button>
        ))}
        <input
          type="text"
          placeholder="Search protocols..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="ml-auto px-3 py-1 text-[11px] rounded"
          style={{
            background: 'var(--card)',
            border: '1px solid var(--border)',
            color: 'var(--foreground)',
            width: 200,
          }}
        />
      </div>

      {/* ── Stablecoin Supply ── */}
      {data.stablecoins && data.stablecoins.length > 0 && (
        <div className="tui-panel">
          <div className="tui-panel-header">
            <span className="tui-panel-title">Stablecoin Circulating Supply</span>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Stablecoin</th>
                  <th>Symbol</th>
                  <th className="text-right">Circulating Supply</th>
                  <th>Chains</th>
                </tr>
              </thead>
              <tbody>
                {data.stablecoins.map((s, i) => (
                  <tr key={s.symbol}>
                    <td style={{ color: 'var(--text-muted)' }}>{i + 1}</td>
                    <td style={{ fontWeight: 600 }}>{s.name}</td>
                    <td>
                      <span className="chain-badge" style={{ fontSize: 9, padding: '1px 6px', borderColor: 'var(--accent-orange)', color: 'var(--accent-orange)' }}>
                        {s.symbol}
                      </span>
                    </td>
                    <td className="text-right" style={{ fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>
                      {formatCurrency(s.circulating)}
                    </td>
                    <td>
                      <div className="flex flex-wrap gap-1">
                        {s.chains.slice(0, 4).map(c => (
                          <span key={c} className="chain-badge" style={{ fontSize: 9, padding: '0 5px' }}>{c}</span>
                        ))}
                        {s.chains.length > 4 && (
                          <span className="chain-badge" style={{ fontSize: 9, padding: '0 5px' }}>+{s.chains.length - 4}</span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── Tabbed Panel: All Protocols / Chain Breakdown ── */}
      <div className="tui-panel">
        <div className="tui-panel-header">
          <div className="flex items-center gap-2">
            <button
              className={`time-btn ${activeTab === 'table' ? 'active' : ''}`}
              onClick={() => setActiveTab('table')}
            >
              All Protocols ({filtered.length})
            </button>
            <button
              className={`time-btn ${activeTab === 'chains' ? 'active' : ''}`}
              onClick={() => setActiveTab('chains')}
            >
              Chain Breakdown
            </button>
          </div>
        </div>

        {activeTab === 'table' ? (
          /* ── Protocol Table ── */
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th onClick={() => handleSort('name')} style={{ cursor: 'pointer' }}>
                    Protocol{sortIndicator('name')}
                  </th>
                  <th>Category</th>
                  <th onClick={() => handleSort('tvl')} style={{ cursor: 'pointer' }} className="text-right">
                    TVL{sortIndicator('tvl')}
                  </th>
                  <th onClick={() => handleSort('change1d')} style={{ cursor: 'pointer' }} className="text-right">
                    24h{sortIndicator('change1d')}
                  </th>
                  <th onClick={() => handleSort('change7d')} style={{ cursor: 'pointer' }} className="text-right">
                    7d{sortIndicator('change7d')}
                  </th>
                  <th onClick={() => handleSort('change30d')} style={{ cursor: 'pointer' }} className="text-right">
                    30d{sortIndicator('change30d')}
                  </th>
                  <th>Chains</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((p, i) => (
                  <tr key={p.slug}>
                    <td style={{ color: 'var(--text-muted)' }}>{i + 1}</td>
                    <td>
                      <div className="flex items-center gap-2">
                        {p.logo && (
                          <img
                            src={p.logo}
                            alt=""
                            width={20}
                            height={20}
                            className="rounded-full"
                            style={{ background: 'var(--card-hover)' }}
                            onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }}
                          />
                        )}
                        <div>
                          <div style={{ fontWeight: 600 }}>{p.name}</div>
                          <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>{p.sub}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span
                        className="chain-badge"
                        style={{
                          borderColor: CATEGORY_COLORS[p.category],
                          color: CATEGORY_COLORS[p.category],
                          fontSize: 9,
                          padding: '1px 6px',
                        }}
                      >
                        {p.category}
                      </span>
                    </td>
                    <td className="text-right" style={{ fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>
                      {formatCurrency(p.tvl)}
                    </td>
                    <td className="text-right">
                      <ChangeCell value={p.change1d} />
                    </td>
                    <td className="text-right">
                      <ChangeCell value={p.change7d} />
                    </td>
                    <td className="text-right">
                      <ChangeCell value={p.change30d} />
                    </td>
                    <td>
                      <div className="flex flex-wrap gap-1">
                        {p.chains.slice(0, 4).map(c => (
                          <span key={c} className="chain-badge" style={{ fontSize: 9, padding: '0 5px' }}>
                            {c}
                          </span>
                        ))}
                        {p.chains.length > 4 && (
                          <span className="chain-badge" style={{ fontSize: 9, padding: '0 5px' }}>
                            +{p.chains.length - 4}
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          /* ── Chain Breakdown ── */
          <div className="p-4 space-y-4">
            {filtered
              .filter(p => Object.keys(p.chainTvls).length > 0)
              .slice(0, 25)
              .map(p => {
                const total = Object.values(p.chainTvls).reduce((s, v) => s + v, 0);
                if (!total) return null;
                const sorted = Object.entries(p.chainTvls).sort((a, b) => b[1] - a[1]);
                const allChains = Object.keys(data.chainTvls);
                return (
                  <div key={p.slug}>
                    <div className="flex justify-between mb-1">
                      <span style={{ fontWeight: 600, fontSize: 12 }}>{p.name}</span>
                      <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{formatCurrency(total)}</span>
                    </div>
                    <div className="flex h-5 rounded overflow-hidden">
                      {sorted.map(([chain, tvl]) => {
                        const pct = (tvl / total) * 100;
                        const ci = allChains.indexOf(chain);
                        return (
                          <div
                            key={chain}
                            title={`${chain}: ${formatCurrency(tvl)} (${pct.toFixed(1)}%)`}
                            style={{
                              width: `${pct}%`,
                              background: CHAIN_COLORS[ci % CHAIN_COLORS.length],
                              minWidth: pct > 0 ? 2 : 0,
                            }}
                          />
                        );
                      })}
                    </div>
                    <div className="flex flex-wrap gap-2 mt-1">
                      {sorted.slice(0, 5).map(([chain, tvl]) => {
                        const ci = allChains.indexOf(chain);
                        return (
                          <span key={chain} style={{ fontSize: 10, color: 'var(--text-muted)' }}>
                            <span
                              className="token-dot"
                              style={{ background: CHAIN_COLORS[ci % CHAIN_COLORS.length] }}
                            />
                            {chain} {formatCurrency(tvl)}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
          </div>
        )}
      </div>

      {/* ── Infrastructure Notes ── */}
      <div className="tui-panel">
        <div className="tui-panel-header">
          <span className="tui-panel-title">Infrastructure — No TVL Data</span>
          <span className="tui-panel-badge">Messaging Protocols</span>
        </div>
        <div className="p-4 space-y-3">
          {INFRA_NOTES.map(note => (
            <div key={note.name} className="flex gap-3" style={{ fontSize: 12 }}>
              <span style={{ color: 'var(--accent-orange)', fontWeight: 700, minWidth: 100 }}>
                {note.name}
              </span>
              <span style={{ color: 'var(--text-muted)' }}>
                {note.reason}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Sub-components ──

function MetricCell({ label, value, sub, noBorder }: {
  label: string;
  value: string;
  sub?: string;
  noBorder?: boolean;
}) {
  return (
    <div
      className={`p-4 lg:p-5 ${noBorder ? '' : 'border-r'}`}
      style={{ borderColor: 'var(--border)' }}
    >
      <div className="counter-label">{label}</div>
      <div className="counter-value" style={{ color: 'var(--foreground)' }}>{value}</div>
      {sub && <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{sub}</div>}
    </div>
  );
}

function ChangeCell({ value }: { value: number | null }) {
  if (value == null) return <span style={{ color: 'var(--text-muted)' }}>—</span>;
  const positive = value >= 0;
  return (
    <span style={{ color: positive ? 'var(--accent-green)' : 'var(--accent-red)', fontVariantNumeric: 'tabular-nums' }}>
      {positive ? '+' : ''}{value.toFixed(2)}%
    </span>
  );
}
