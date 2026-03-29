/**
 * DeFi Llama data connector.
 *
 * Uses the /protocols list endpoint (single request) for protocol TVL data,
 * plus the /stablecoins endpoint for stablecoin circulating supply.
 *
 * Handles parent-protocol aggregation — many large protocols (Aave, Uniswap,
 * etc.) are split into sub-versions in DeFi Llama. We aggregate their TVL,
 * chains, and chain breakdowns under the parent.
 */

import { PROTOCOLS, STABLECOINS } from './protocols';

const BASE = 'https://api.llama.fi';

// ── Types ──
export interface ProtocolTvlData {
  name: string;
  slug: string;
  category: string;
  sub: string;
  tvl: number;
  change1d: number | null;
  change7d: number | null;
  change30d: number | null;
  chains: string[];
  chainTvls: Record<string, number>;
  logo: string;
}

export interface StablecoinData {
  name: string;
  symbol: string;
  circulating: number;
  chains: string[];
}

export interface DashboardData {
  protocols: ProtocolTvlData[];
  stablecoins: StablecoinData[];
  totalTvl: number;
  categoryTvls: Record<string, number>;
  chainTvls: Record<string, number>;
  lastUpdated: string;
}

// Skip keys that aren't real chains
const NON_CHAIN_KEYS = new Set([
  'borrowed', 'staking', 'pool2', 'vesting', 'offers',
]);
function isChainKey(key: string): boolean {
  return !NON_CHAIN_KEYS.has(key) && !key.includes('-');
}

// ── Main loader ──

export async function loadDashboardData(): Promise<DashboardData> {
  // Fetch protocols and stablecoins in parallel
  const [protocolsRes, stablesRes] = await Promise.all([
    fetch(`${BASE}/protocols`, { cache: 'no-store' }),
    fetch('https://stablecoins.llama.fi/stablecoins?includePrices=false', { cache: 'no-store' }),
  ]);

  if (!protocolsRes.ok) throw new Error(`DeFi Llama /protocols: ${protocolsRes.status}`);
  const list: Record<string, any>[] = await protocolsRes.json();

  // ── Stablecoins ──
  const stablecoins: StablecoinData[] = [];
  if (stablesRes.ok) {
    const stablesData = await stablesRes.json();
    const peggedAssets: any[] = stablesData.peggedAssets ?? [];
    const byId: Record<number, any> = {};
    peggedAssets.forEach(a => { byId[a.id] = a; });

    for (const [name, info] of Object.entries(STABLECOINS)) {
      const asset = byId[info.id];
      if (!asset) continue;
      const circulating = asset.circulating?.peggedUSD ?? 0;
      const chains = Object.keys(asset.chainCirculating ?? {});
      stablecoins.push({ name, symbol: info.symbol, circulating, chains });
    }
    stablecoins.sort((a, b) => b.circulating - a.circulating);
  }

  // ── Protocols ──
  // Index by slug
  const bySlug: Record<string, any> = {};
  list.forEach(p => { bySlug[p.slug] = p; });

  // Index by parentProtocol — group sub-protocols under their parent
  const byParent: Record<string, any[]> = {};
  list.forEach(p => {
    if (p.parentProtocol) {
      if (!byParent[p.parentProtocol]) byParent[p.parentProtocol] = [];
      byParent[p.parentProtocol].push(p);
    }
  });

  // Build normalised protocol objects
  const protocols: ProtocolTvlData[] = [];

  for (const [name, info] of Object.entries(PROTOCOLS)) {
    let tvl = 0;
    let change1d: number | null = null;
    let change7d: number | null = null;
    let change30d: number | null = null;
    let chains: string[] = [];
    let chainTvls: Record<string, number> = {};
    let logo = '';
    let slug = '';

    if (info.slug) {
      // Direct slug match
      const p = bySlug[info.slug];
      if (!p) continue;

      slug = info.slug;
      tvl = (p.tvl ?? 0) + (info.includeStaking ? (p.staking ?? 0) : 0);
      change1d = p.change_1d ?? null;
      change7d = p.change_7d ?? null;
      change30d = p.change_30d ?? null;
      chains = p.chains ?? [];
      logo = p.logo ?? '';

      const raw: Record<string, number> = p.chainTvls ?? {};
      for (const [chain, val] of Object.entries(raw)) {
        if (isChainKey(chain) && typeof val === 'number' && val > 0) {
          chainTvls[chain] = val;
        }
      }
    } else if (info.parentId) {
      // Aggregate all sub-protocols under this parent
      const children = byParent[info.parentId];
      if (!children || children.length === 0) continue;

      slug = info.parentId.replace('parent#', '');

      // Use the largest child's logo
      const biggest = children.reduce((a, b) => {
        const aTvl = (a.tvl || 0) + (info.includeStaking ? (a.staking || 0) : 0);
        const bTvl = (b.tvl || 0) + (info.includeStaking ? (b.staking || 0) : 0);
        return aTvl > bTvl ? a : b;
      });
      logo = biggest.logo ?? '';

      // Aggregate TVL and chain data
      const chainsSet = new Set<string>();
      let totalTvl = 0;
      let weightedChange1d = 0, weight1d = 0;
      let weightedChange7d = 0, weight7d = 0;
      let weightedChange30d = 0, weight30d = 0;

      for (const child of children) {
        const childTvl = (child.tvl ?? 0) + (info.includeStaking ? (child.staking ?? 0) : 0);
        totalTvl += childTvl;

        // Weighted average for % changes (weight by TVL)
        if (child.change_1d != null && childTvl > 0) {
          weightedChange1d += child.change_1d * childTvl;
          weight1d += childTvl;
        }
        if (child.change_7d != null && childTvl > 0) {
          weightedChange7d += child.change_7d * childTvl;
          weight7d += childTvl;
        }
        if (child.change_30d != null && childTvl > 0) {
          weightedChange30d += child.change_30d * childTvl;
          weight30d += childTvl;
        }

        // Merge chains
        (child.chains ?? []).forEach((c: string) => chainsSet.add(c));

        // Merge chain TVLs
        const raw: Record<string, number> = child.chainTvls ?? {};
        for (const [chain, val] of Object.entries(raw)) {
          if (isChainKey(chain) && typeof val === 'number' && val > 0) {
            chainTvls[chain] = (chainTvls[chain] || 0) + val;
          }
        }
      }

      tvl = totalTvl;
      change1d = weight1d > 0 ? weightedChange1d / weight1d : null;
      change7d = weight7d > 0 ? weightedChange7d / weight7d : null;
      change30d = weight30d > 0 ? weightedChange30d / weight30d : null;
      chains = [...chainsSet];
    }

    protocols.push({
      name,
      slug,
      category: info.category,
      sub: info.sub,
      tvl,
      change1d,
      change7d,
      change30d,
      chains,
      chainTvls,
      logo,
    });
  }

  // Sort by TVL descending
  protocols.sort((a, b) => b.tvl - a.tvl);

  // Aggregates
  const totalTvl = protocols.reduce((s, p) => s + p.tvl, 0);

  const categoryTvls: Record<string, number> = {};
  protocols.forEach(p => {
    categoryTvls[p.category] = (categoryTvls[p.category] || 0) + p.tvl;
  });

  const chainTvlsAgg: Record<string, number> = {};
  protocols.forEach(p => {
    for (const [chain, tvl] of Object.entries(p.chainTvls)) {
      chainTvlsAgg[chain] = (chainTvlsAgg[chain] || 0) + tvl;
    }
  });

  return {
    protocols,
    stablecoins,
    totalTvl,
    categoryTvls,
    chainTvls: chainTvlsAgg,
    lastUpdated: new Date().toISOString(),
  };
}
