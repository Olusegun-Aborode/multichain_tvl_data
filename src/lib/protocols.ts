/**
 * Protocol registry — maps display name → DeFi Llama identifier + metadata.
 *
 * Many large protocols are split into sub-versions in DeFi Llama
 * (e.g., "aave" → "aave-v2", "aave-v3"). These use `parentId` to
 * aggregate all sub-protocols. Smaller protocols use `slug` directly.
 *
 * Slugs and parentIds verified against https://api.llama.fi/protocols
 */

export interface ProtocolInfo {
  /** Direct slug — matches exactly one entry in /protocols */
  slug?: string;
  /** Parent protocol ID — aggregates all sub-protocols with this parentProtocol */
  parentId?: string;
  category: string;
  sub: string;
  /** Include staking TVL in the total (e.g., Chainlink) */
  includeStaking?: boolean;
}

export const PROTOCOLS: Record<string, ProtocolInfo> = {
  // ── TRADING ──
  "Uniswap":        { parentId: "parent#uniswap",      category: "TRADING", sub: "Spot DEX" },
  "Curve Finance":  { slug: "curve-dex",                category: "TRADING", sub: "Spot DEX" },
  "PancakeSwap":    { parentId: "parent#pancakeswap",   category: "TRADING", sub: "Spot DEX" },
  "Raydium":        { parentId: "parent#raydium",       category: "TRADING", sub: "Spot DEX" },
  "Aerodrome":      { parentId: "parent#aerodrome",     category: "TRADING", sub: "Spot DEX" },
  "Orca":           { slug: "orca-dex",                 category: "TRADING", sub: "Spot DEX" },
  "Velodrome":      { parentId: "parent#velodrome",     category: "TRADING", sub: "Spot DEX" },
  "Hyperliquid":    { parentId: "parent#hyperliquid",   category: "TRADING", sub: "Perp DEX" },
  "dYdX":           { parentId: "parent#dydx",          category: "TRADING", sub: "Perp DEX" },
  "GMX":            { parentId: "parent#gmx",           category: "TRADING", sub: "Perp DEX" },
  "Jupiter":        { parentId: "parent#jupiter",       category: "TRADING", sub: "Aggregator / Perp" },
  "Aster":          { parentId: "parent#astherus",      category: "TRADING", sub: "DEX / Bridge" },
  "Drift Protocol": { parentId: "parent#drift",         category: "TRADING", sub: "Perp DEX" },
  "1inch":          { slug: "1inch",                    category: "TRADING", sub: "DEX Aggregator" },
  "CoW Protocol":   { slug: "cowswap",                  category: "TRADING", sub: "DEX / Solver" },
  "KyberSwap":      { parentId: "parent#kyberswap",     category: "TRADING", sub: "DEX Aggregator" },

  // ── CAPITAL MARKETS ──
  "Aave":           { parentId: "parent#aave",          category: "CAPITAL MARKETS", sub: "Lending" },
  "Compound":       { parentId: "parent#compound-finance",category: "CAPITAL MARKETS", sub: "Lending" },
  "Morpho":         { parentId: "parent#morpho",        category: "CAPITAL MARKETS", sub: "Lending" },
  "Spark":          { parentId: "parent#spark",         category: "CAPITAL MARKETS", sub: "Lending" },
  "Venus":          { parentId: "parent#venus-finance", category: "CAPITAL MARKETS", sub: "Lending" },
  "Kamino":         { slug: "kamino-lend",              category: "CAPITAL MARKETS", sub: "Lending" },
  "Maple Finance":  { slug: "maple",                    category: "CAPITAL MARKETS", sub: "Lending / RWA" },
  "Fluid":          { slug: "fluid-lending",            category: "CAPITAL MARKETS", sub: "Lending / DEX" },
  "Pendle":         { slug: "pendle",                   category: "CAPITAL MARKETS", sub: "Yield" },
  "Convex":         { slug: "convex-finance",           category: "CAPITAL MARKETS", sub: "Yield" },
  "Yearn":          { slug: "yearn-finance",            category: "CAPITAL MARKETS", sub: "Yield" },
  "Lido":           { slug: "lido",                     category: "CAPITAL MARKETS", sub: "Liquid Staking" },
  "Rocket Pool":    { slug: "rocket-pool",              category: "CAPITAL MARKETS", sub: "Liquid Staking" },
  "Jito":           { parentId: "parent#jito",          category: "CAPITAL MARKETS", sub: "Liquid Staking" },
  "Marinade":       { slug: "marinade-liquid-staking",  category: "CAPITAL MARKETS", sub: "Liquid Staking" },
  "Mantle mETH":    { slug: "meth-protocol",            category: "CAPITAL MARKETS", sub: "Liquid Staking" },
  "Mantle Restaking":{ slug: "mantle-restaking",        category: "CAPITAL MARKETS", sub: "Restaking" },
  "EigenLayer":     { slug: "eigencloud",               category: "CAPITAL MARKETS", sub: "Restaking" },
  "Symbiotic":      { slug: "symbiotic",                category: "CAPITAL MARKETS", sub: "Restaking" },
  "Ether.fi":       { parentId: "parent#ether-fi",      category: "CAPITAL MARKETS", sub: "LRT" },
  "Renzo":          { slug: "renzo",                    category: "CAPITAL MARKETS", sub: "LRT" },
  "Kelp DAO":       { slug: "kelp",                     category: "CAPITAL MARKETS", sub: "LRT" },
  "OpenGDP":        { slug: "opengdp-shared-security",  category: "CAPITAL MARKETS", sub: "Shared Security" },

  // ── CROSS-CHAIN ──
  "Stargate":       { parentId: "parent#stargate-finance", category: "CROSS-CHAIN", sub: "Bridge" },
  "Across Protocol":{ slug: "across",                   category: "CROSS-CHAIN", sub: "Bridge / Intent" },
  "Synapse":        { slug: "synapse",                  category: "CROSS-CHAIN", sub: "Bridge" },
  "deBridge":       { slug: "debridge",                 category: "CROSS-CHAIN", sub: "Bridge" },
  "Li.Fi":          { parentId: "parent#li.fi",         category: "CROSS-CHAIN", sub: "Bridge Aggregator" },
  "Everclear":      { slug: "everclear",                category: "CROSS-CHAIN", sub: "Bridge" },
  "NEAR Intents":   { slug: "near-intents",             category: "CROSS-CHAIN", sub: "Intent Network" },

  // ── TOKENIZED ASSETS / STABLECOINS ──
  "Ondo Finance":   { parentId: "parent#ondo-finance",  category: "TOKENIZED ASSETS", sub: "RWA" },
  "Centrifuge":     { slug: "centrifuge-protocol",      category: "TOKENIZED ASSETS", sub: "RWA" },
  "Goldfinch":      { slug: "goldfinch",                category: "TOKENIZED ASSETS", sub: "RWA" },
  "BlackRock BUIDL":{ slug: "blackrock-buidl",          category: "TOKENIZED ASSETS", sub: "RWA / Tokenized Treasury" },
  "Paxos (PAXG)":   { slug: "paxos-gold",              category: "TOKENIZED ASSETS", sub: "Tokenized Gold" },
  "Ethena":         { parentId: "parent#ethena",        category: "TOKENIZED ASSETS", sub: "Synthetic Stablecoin" },
  "Sky (DAI/USDS)": { parentId: "parent#maker",         category: "TOKENIZED ASSETS", sub: "Stablecoin / Lending" },
  "Frax":           { parentId: "parent#frax-finance",  category: "TOKENIZED ASSETS", sub: "Stablecoin / DeFi" },

  // ── INFRA ──
  "Chainlink":      { parentId: "parent#chainlink",     category: "INFRA", sub: "Oracle", includeStaking: true },
  "VeloraDEX":      { slug: "velox-dex",                category: "TRADING", sub: "Spot DEX" },
};

/**
 * Infrastructure protocols that don't carry traditional TVL.
 * Messaging layers relay cross-chain messages — they hold no liquidity.
 */
export const INFRA_NOTES: { name: string; reason: string }[] = [
  {
    name: "LayerZero",
    reason: "LayerZero is a cross-chain messaging protocol. It relays messages between blockchains but does not hold or lock user funds, so it has no TVL or volume metric on DeFi Llama.",
  },
  {
    name: "Wormhole",
    reason: "Wormhole is a cross-chain messaging and bridging protocol. Its core function is message passing between chains — it does not custody assets in a way that registers as TVL on DeFi Llama.",
  },
];

/** Stablecoin IDs from DeFi Llama /stablecoins API — tracked by circulating supply */
export const STABLECOINS: Record<string, { id: number; symbol: string }> = {
  "Tether (USDT)":       { id: 1,   symbol: "USDT" },
  "USD Coin (USDC)":     { id: 2,   symbol: "USDC" },
  "Sky Dollar (USDS)":   { id: 209, symbol: "USDS" },
  "Dai (DAI)":           { id: 5,   symbol: "DAI" },
  "Ethena USDe":         { id: 146, symbol: "USDe" },
  "Frax (FRAX)":         { id: 6,   symbol: "FRAX" },
  "First Digital (FDUSD)":{ id: 119, symbol: "FDUSD" },
  "USD1 (WLFI)":         { id: 262, symbol: "USD1" },
};

export const CATEGORIES = [
  "TRADING",
  "CAPITAL MARKETS",
  "CROSS-CHAIN",
  "TOKENIZED ASSETS",
  "INFRA",
] as const;

export const CATEGORY_COLORS: Record<string, string> = {
  "TRADING":          "var(--chart-1)",
  "CAPITAL MARKETS":  "var(--accent-green)",
  "CROSS-CHAIN":      "var(--accent-yellow)",
  "TOKENIZED ASSETS": "var(--accent-orange)",
  "INFRA":            "var(--accent-cyan)",
};
