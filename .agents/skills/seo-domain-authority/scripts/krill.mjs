#!/usr/bin/env node
// KrillData Skills helper. Zero dependencies, Node 18+.
// Free calls go keyless. Paid calls read their price live and print it before anything is spent.
// Source of truth: shared/scripts/krill.mjs in github.com/openkrill-labs/krilldata-skills (MIT).

const API = "https://api.openkrill.app";
const DATA = "https://data.openkrill.app";
const SIGNUP = "https://data.openkrill.app/signup?utm_source=krilldata-skills";
const UA = "krilldata-skills/0.1 (+https://github.com/openkrill-labs/krilldata-skills)";

// Where each agent-tools MCP server lives. Prices are never stored here: they come from /v1/prices.
const MCP_HOSTS = {
  api: "https://api.openkrill.app/mcp",
  "seo-audit": "https://seoaudit.openkrill.app/mcp",
  "site-check": "https://sitecheck.openkrill.app/mcp",
  "company-jobs": "https://jobs.openkrill.app/mcp",
  "hiring-signals": "https://hiring.openkrill.app/mcp",
  "eu-business": "https://eubusiness.openkrill.app/mcp",
  mailcheck: "https://mailcheck.openkrill.app/mcp",
  "page-fetch": "https://pagefetch.openkrill.app/mcp",
};

// data_* tools on the api server that bill a named collection instead of the default credit.
const DATA_COLLECTIONS = {
  data_leadership_changes: "sec/leadership",
  data_building_permits: "permits/addresses",
  data_domain_authority: "domains/authority",
};

const KEY = (process.env.KRILLDATA_API_KEY || "").trim();
const DEFAULT_AUTO_APPROVE_USD = 0.005;
const AUTO_ENV = (process.env.KRILLDATA_AUTO_APPROVE_USD ?? "").trim();
const AUTO_USD = AUTO_ENV === "" || Number.isNaN(Number(AUTO_ENV)) ? DEFAULT_AUTO_APPROVE_USD : Math.max(0, Number(AUTO_ENV));

const HELP = `krill.mjs - KrillData Skills helper

Free (no key, about 100 calls a day per network):
  node krill.mjs call <server> <tool> '<json args>'
      Call an agent-tools MCP tool keyless. Servers: ${Object.keys(MCP_HOSTS).join(", ")}

Paid (needs KRILLDATA_API_KEY; the price is read live and printed first):
  node krill.mjs quote <target> [<target> ...]
      Price a plan without spending. A target is <server>/<tool> for MCP tools,
      or a KrillData path such as web/map or agent-tools/domains.authority.list.
  node krill.mjs call <server> <tool> '<json args>' --paid [--yes]
      Same MCP call, sent with your key. Without --yes it prints the cost and stops.
  node krill.mjs get <path> [name=value ...] [--yes]
      Call a KrillData endpoint, such as web/map url=https://example.com.
  node krill.mjs social <path> [name=value ...] [--yes]
      Call a KrillData Social endpoint. Paid only from an x402 (crypto) balance.
  node krill.mjs balance
      Show your KrillData balances (general and social).

--yes approves one paid call after you have shown its cost to the user.
KRILLDATA_AUTO_APPROVE_USD sets the most a single call may cost to run without --yes
(the cost line is still printed first). Default 0.005 (half a cent); set it to 0 so
every paid call needs --yes.

Get a key with $1 free credit: ${SIGNUP}`;

function out(line) {
  process.stdout.write(line + "\n");
}

function fail(code, line) {
  out(line);
  process.exit(code);
}

async function getJson(url, headers = {}) {
  const res = await fetch(url, { headers: { "user-agent": UA, accept: "application/json", ...headers } });
  const text = await res.text();
  let body;
  try {
    body = JSON.parse(text);
  } catch {
    body = { raw: text.slice(0, 500) };
  }
  return { status: res.status, headers: res.headers, body };
}

function usd(micro) {
  return `$${(micro / 1e6).toFixed(micro % 1000 === 0 ? 3 : 4)}`;
}

let pricesCache;
async function apiPrices() {
  pricesCache ??= (await getJson(`${API}/v1/prices`)).body;
  return pricesCache;
}

let endpointsCache;
async function dataEndpoints() {
  endpointsCache ??= (await getJson(`${DATA}/v1/utility/endpoints`)).body.data;
  return endpointsCache;
}

let apiToolsCache;
async function apiToolList() {
  apiToolsCache ??= (await mcpRequest(MCP_HOSTS.api, "tools/list", {}, false)).result?.tools ?? [];
  return apiToolsCache;
}

// Price of one MCP tool call in micro-USD: { micro, maxMicro, source, note }.
async function priceMcp(server, tool) {
  const prices = await apiPrices();
  if (server === "api" && tool.startsWith("data_")) {
    const collection = DATA_COLLECTIONS[tool];
    const creditUsd = Number(prices.data.collectionCreditUsd?.[collection] ?? prices.data.creditUsd);
    const desc = (await apiToolList()).find((t) => t.name === tool)?.description ?? "";
    if (/Costs 0 credits/.test(desc)) return { micro: 0, maxMicro: 0, source: `${API}/v1/prices`, note: "free" };
    const most = desc.match(/at most (\d+)/) ?? desc.match(/per feed read \((\d+)\)/);
    const credits = most ? Number(most[1]) : 1;
    const micro = Math.round(creditUsd * 1e6);
    return {
      micro,
      maxMicro: micro * credits,
      source: `${API}/v1/prices (data.${collection ? `collectionCreditUsd["${collection}"]` : "creditUsd"})`,
      note: credits > 1 ? `1 credit per source, up to ${credits}` : "",
    };
  }
  const row = prices.tools.find((t) => t.server === server && (t.tool === tool || t.mcpName === tool));
  if (!row) return null;
  return { micro: row.priceMicro, maxMicro: row.priceMicro, source: `${API}/v1/prices`, note: row.unit };
}

// Price of one KrillData REST call: { micro, social, source }.
async function priceData(path) {
  const d = await dataEndpoints();
  const clean = path.replace(/^\/?(v1\/)?/, "");
  for (const p of d.platforms) {
    const e = p.endpoints.find((x) => x.path === clean);
    if (e) return { micro: e.price_micro_usd, maxMicro: e.price_micro_usd, social: false, source: `${DATA}/v1/utility/endpoints` };
  }
  const at = d.agent_tools.find((x) => x.path === clean);
  if (at) return { micro: at.price_micro_usd, maxMicro: at.price_micro_usd, social: false, source: `${DATA}/v1/utility/endpoints` };
  for (const p of d.social.platforms) {
    const e = p.endpoints.find((x) => x.path === clean);
    if (e) return { micro: e.price_micro_usd, maxMicro: e.price_micro_usd, social: true, source: `${DATA}/v1/utility/endpoints (social)` };
  }
  return null;
}

async function priceTarget(target) {
  const slash = target.indexOf("/");
  const head = target.slice(0, slash);
  if (slash > 0 && MCP_HOSTS[head] && !target.startsWith("agent-tools/")) {
    const p = await priceMcp(head, target.slice(slash + 1));
    return p && { ...p, social: false };
  }
  return priceData(target);
}

async function balances() {
  if (!KEY) return null;
  const r = await getJson(`${DATA}/v1/credits`, { "x-api-key": KEY });
  if (r.status === 401) fail(2, `KEY_REJECTED: KrillData did not accept KRILLDATA_API_KEY (401). Get a key at ${SIGNUP}`);
  return r.body.balances ?? null;
}

function costLine(label, p) {
  const range = p.maxMicro > p.micro ? `${usd(p.micro)} to ${usd(p.maxMicro)}` : usd(p.micro);
  return `COST: ${label} = ${range} per call${p.note && p.note !== "per call" ? ` (${p.note})` : ""}, read live from ${p.source}`;
}

// Prints the cost, checks the balance, and decides whether this call may spend. Exits when it may not.
async function gate(label, p, yes, bucket) {
  out(costLine(label, p));
  const bal = await balances();
  if (bal) {
    const have = bucket === "social" ? bal.social : bal.general + (bal.social ?? 0);
    out(`BALANCE: ${bucket === "social" ? "social (x402)" : "general"} ${usd(have)}`);
    if (have < p.maxMicro) {
      if (bucket === "social") {
        fail(5, [
          "NEEDS_X402_BALANCE: KrillData Social is paid only from an x402 (USDC on Base) balance.",
          "Card credit and the free $1 sign-up credit cannot pay for it, so do not suggest a card top-up.",
          `Top up from an x402 wallet: POST ${DATA}/v1/credits/x402?usd=1 with your key (packs: 1, 10, 25 USD), then answer the 402 challenge with PAYMENT-SIGNATURE.`,
          `An x402-capable agent wallet can also pay one call directly: call ${DATA}/v1/<path> without a key and answer its 402 (0.01 USD per payment, the rest stays as social balance).`,
          `Docs: ${DATA}/social`,
        ].join("\n"));
      }
      fail(5, `LOW_BALANCE: this call can cost up to ${usd(p.maxMicro)}. Top up at ${DATA}/dashboard#top-up`);
    }
  }
  if (yes || (AUTO_USD > 0 && p.maxMicro <= Math.round(AUTO_USD * 1e6))) {
    out(yes ? "APPROVED: --yes" : `APPROVED: under KRILLDATA_AUTO_APPROVE_USD=${AUTO_USD}`);
    return;
  }
  fail(10, "CONFIRM_NEEDED: show this cost to the user, and re-run the same command with --yes once they agree.");
}

async function mcpRequest(url, method, params, withKey) {
  const headers = {
    "user-agent": UA,
    "content-type": "application/json",
    accept: "application/json, text/event-stream",
  };
  if (withKey) headers["x-api-key"] = KEY;
  const res = await fetch(url, { method: "POST", headers, body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }) });
  const text = await res.text();
  const data = text.match(/^data: (.*)$/m);
  try {
    return JSON.parse(data ? data[1] : text);
  } catch {
    return { error: { message: `HTTP ${res.status}: ${text.slice(0, 300)}` } };
  }
}

function parseArgs(argv) {
  const flags = new Set(argv.filter((a) => a.startsWith("--")));
  const rest = argv.filter((a) => !a.startsWith("--"));
  return { flags, rest };
}

async function cmdCall(rest, flags) {
  const [server, tool, json = "{}"] = rest;
  const url = MCP_HOSTS[server];
  if (!url || !tool) fail(1, `Usage: krill.mjs call <server> <tool> '<json>' [--paid] [--yes]\nServers: ${Object.keys(MCP_HOSTS).join(", ")}`);
  let args;
  try {
    args = JSON.parse(json);
  } catch {
    fail(1, `BAD_JSON: ${json}`);
  }
  const paid = flags.has("--paid");
  let before = null;
  if (paid) {
    if (!KEY) fail(2, `NO_KEY: --paid needs KRILLDATA_API_KEY. Get one with $1 free credit at ${SIGNUP}`);
    const p = await priceMcp(server, tool);
    if (!p) fail(1, `UNKNOWN_TOOL: ${server}/${tool} is not in ${API}/v1/prices`);
    await gate(`${server}/${tool}`, p, flags.has("--yes"), "general");
    before = await balances();
  } else {
    out(`FREE: ${server}/${tool} keyless (no charge; about 100 keyless calls a day per network)`);
  }
  const r = await mcpRequest(url, "tools/call", { name: tool, arguments: args }, paid);
  if (r.error) fail(3, `ERROR: ${r.error.message}`);
  const text = (r.result?.content ?? []).map((c) => c.text ?? "").join("\n");
  if (r.result?.isError && /anonymous_daily_limit/.test(text)) {
    const p = await priceMcp(server, tool);
    fail(4, [
      "FREE_LIMIT_REACHED: today's keyless calls from this network are used up (resets 00:00 UTC).",
      KEY
        ? `Your KRILLDATA_API_KEY can run it now: ${p ? costLine(`${server}/${tool}`, p) : "price unknown"}. Re-run with --paid after the user agrees.`
        : `A KrillData key lifts the limit and pays per call (${p ? usd(p.micro) : "see /v1/prices"} here). Sign up with $1 free credit: ${SIGNUP}`,
    ].join("\n"));
  }
  if (r.result?.isError) fail(3, `TOOL_ERROR: ${text.slice(0, 2000)}`);
  if (paid && before) {
    const after = await balances();
    out(`CHARGED: ${usd(Math.max(0, before.general - after.general))} (balance ${usd(before.general)} -> ${usd(after.general)})`);
  }
  out(text);
}

async function cmdGet(rest, flags, social) {
  const [path, ...pairs] = rest;
  if (!path) fail(1, "Usage: krill.mjs get <path> [name=value ...] [--yes]");
  const p = await priceData(path);
  if (!p) fail(1, `UNKNOWN_ENDPOINT: ${path} is not listed at ${DATA}/v1/utility/endpoints`);
  if (p.social && !social) fail(1, `SOCIAL_ENDPOINT: ${path} is a KrillData Social endpoint. Use the social command; it is paid only from an x402 balance.`);
  if (!p.social && social) fail(1, `NOT_SOCIAL: ${path} is a regular KrillData endpoint. Use the get command.`);
  if (!KEY) {
    fail(2, social
      ? `NO_KEY: KrillData Social needs a key with an x402 (crypto) balance, or an x402 agent wallet that pays the 402 challenge itself. Card credit cannot pay for it. Docs: ${DATA}/social`
      : `NO_KEY: ${path} needs KRILLDATA_API_KEY (${usd(p.micro)} a call). Sign up with $1 free credit: ${SIGNUP}`);
  }
  await gate(path, p, flags.has("--yes"), social ? "social" : "general");
  const qs = new URLSearchParams(pairs.map((kv) => [kv.slice(0, kv.indexOf("=")), kv.slice(kv.indexOf("=") + 1)]));
  const clean = path.replace(/^\/?(v1\/)?/, "");
  const r = await getJson(`${DATA}/v1/${clean}?${qs}`, { "x-api-key": KEY });
  const charged = r.headers.get("x-credits-used");
  if (charged !== null) out(`CHARGED: ${usd(Number(charged))}${r.body.cached ? " (cache hit)" : ""}`);
  if (r.body.success === false) fail(3, `ERROR ${r.status}: ${r.body.error?.type}: ${r.body.error?.message}`);
  out(JSON.stringify(r.body.data ?? r.body, null, 1));
}

async function cmdQuote(targets) {
  if (targets.length === 0) fail(1, "Usage: krill.mjs quote <target> [<target> ...]");
  let low = 0;
  let high = 0;
  for (const t of targets) {
    const p = await priceTarget(t);
    if (!p) {
      out(`UNKNOWN: ${t}`);
      continue;
    }
    low += p.micro;
    high += p.maxMicro;
    out(`${costLine(t, p)}${p.social ? " [x402 balance only]" : ""}`);
  }
  out(`TOTAL: ${high > low ? `${usd(low)} to ${usd(high)}` : usd(low)} for ${targets.length} paid call(s)`);
}

async function main() {
  const [cmd, ...argv] = process.argv.slice(2);
  const { flags, rest } = parseArgs(argv);
  if (!cmd || cmd === "help" || flags.has("--help")) return out(HELP);
  if (cmd === "call") return cmdCall(rest, flags);
  if (cmd === "get") return cmdGet(rest, flags, false);
  if (cmd === "social") return cmdGet(rest, flags, true);
  if (cmd === "quote") return cmdQuote(rest);
  if (cmd === "balance") {
    if (!KEY) fail(2, `NO_KEY: set KRILLDATA_API_KEY. Get one with $1 free credit at ${SIGNUP}`);
    const b = await balances();
    return out(`BALANCE: general ${usd(b?.general ?? 0)}, social (x402) ${usd(b?.social ?? 0)}`);
  }
  fail(1, HELP);
}

main().catch((e) => fail(3, `ERROR: ${e.message}`));
