/* قواعد الراصد كلها: من يدخل، في أي مجال، ولماذا ظهر. دوال صافية بلا شبكة، ولها اختبارات في dev/test/. */
export const DAY = 86400000;
export const LIMITS = {
  newDays: 30,            // الأصغر من هذا في «الجديد»، والأكبر في «الصاعد»
  newStars: 100, upWeek: 50, upDay: 20,
  security: { stars: 30, forks: 3, days: 90 },
  perOwner: 2, perCat: 8, list: 50, catList: 25,
};

/* ---------- البوابة: مشاريع لا تدخل القوائم الآلية ---------- */
const STRONG = /\b(nsfw|porn|hentai|uncensored|keygen|aimbot|wallhack|cheat[- ]?menu|mod[- ]?menu|triggerbot|spoofer|casino|betting|gambling|sniper[- ]?bot|mev[- ]?bot|copy[- ]?trading|free[- ]?followers|undetected|cracked|activator|license[- ]?bypass|abliterated|jailbreak\w* (proxy|prompt)s?|(claude|gpt|chatgpt|deepseek|codex|gemini) jailbreak\w*|account pool(ing)?|unlimited free)\b|破甲|破解版|成人|赌|签到|不限量/i;
const WEAK = [/\bcrack\b/i, /\bairdrop\b/i, /\broblox\b/i, /\bpolymarket\b/i, /\bjailbreak\b/i, /\btrading[- ]?bot\b/i, /\bvalorant\b/i, /\bfortnite\b/i, /\bexecutor\b/i, /\bfree (download|premium)\b/i, /\bmemecoin\b/i, /\bpump\.?fun\b/i, /\b(solana|crypto)\b.*\bbot\b/i, /\bcheats?\b/i, /\bunlock(er)?\b/i];
/** يرجع سبب المنع أو null. big: أسماء المشاريع الكبيرة (5000 نجمة فأكثر) → صاحبها. */
export function gate(r, now, big) {
  const text = `${r.n.split('/')[1].replace(/[-_.]/g, ' ')} ${r.d || ''} ${(r.tp || []).join(' ').replace(/-/g, ' ')}`;
  if (r.fk || r.ar) return 'archived';
  if (!r.d && !r.l) return 'empty';
  if (r.s >= 100 && r.f < Math.max(3, r.s * 0.01)) return 'forks';
  if (STRONG.test(text)) return 'words';
  if (WEAK.filter((w) => w.test(text)).length >= 2) return 'words';
  const age = (now - Date.parse(r.c)) / DAY; const [owner, name] = r.n.toLowerCase().split('/');
  if (age < 90 && name.length > 3 && big && big.has(name) && big.get(name) !== owner) return 'samename';
  if (age < 90 && r.s < 1000 && /^awesome-/.test(name)) return 'awesome';
  return null;
}

/* ---------- المجالات ---------- */
const w = (s) => new RegExp('\\b(' + s + ')\\b', 'i');
export const CATS = [
  { id: 'sec', name: 'الأمن السيبراني', t: /^(security.*|.*-security|cyber.*|infosec|appsec|devsecops|pentest.*|penetration-testing|red-team.*|blue-team.*|osint|vulnerabilit.*|cve.*|malware.*|reverse-engineering|forensics|dfir|threat-.*|siem|incident-response|bug-?bounty|ctf|fuzzing|owasp|cryptography|encryption|hacking.*|exploit.*|password-manager)$/, w: w('pentest\\w*|vulnerabilit\\w+|exploits?|malware|forensics?|CVE|firewall|cybersecurity|infosec|red team'), plus: 1 },
  { id: 'agent', name: 'وكلاء الذكاء', t: /^(ai-agents?.*|agents?|agentic.*|mcp.*|model-context-protocol|agent-.*|claude-code.*|claude-skills|codex.*|coding-agents?|multi-agent.*|autonomous-agents)$/, w: w('agents?|agentic|MCP|skills?|Claude Code|Codex') },
  { id: 'ai', name: 'نماذج الذكاء', t: /^(ai|artificial-intelligence|llms?|llm-.*|machine-learning|deep-learning|rag|ollama|local-llm|inference|pytorch|computer-vision|tts|text-to-.*|generative-ai|fine-tuning|nlp|diffusion.*|transformers?|speech.*)$/, w: w('LLMs?|inference|neural|speech|diffusion|language models?|text-to-\\w+|voice') },
  { id: 'dev', name: 'أدوات المطورين', t: /^(cli|terminal|tui|developer-tools|devtools|compiler|programming-language|ide|vscode.*|neovim.*|git|testing|debugging|linter|sdk|code-review|build-tool|package-manager|shell)$/, w: w('compiler|debugger|SDK|editor|CLI|terminal|linter|developers?') },
  { id: 'web', name: 'الويب', t: /^(react.*|vue.*|svelte.*|nextjs|css|tailwind.*|frontend|ui-components|ui|browser.*|chrome-extension|design-system|html|web|wasm|webassembly|javascript-framework)$/, w: w('frontend|websites?|browser|React|web app') },
  { id: 'mobile', weak: 1, name: 'الجوال', t: /^(android.*|ios.*|flutter|react-native|kotlin.*|swiftui|mobile.*|iphone)$/, w: w('Android|iPhone|iOS|mobile') },
  { id: 'desk', weak: 1, name: 'برامج الحاسب', t: /^(windows.*|macos.*|linux.*|desktop.*|electron|tauri|productivity|gtk|qt)$/, w: w('Windows|macOS|desktop|Linux') },
  { id: 'infra', name: 'الخوادم والبيانات', t: /^(self-hosted|selfhosted|homelab|docker.*|kubernetes|k8s|devops|monitoring|cloud.*|networking|vpn|proxy|database|sql.*|postgres.*|analytics|observability|backend|server|storage)$/, w: w('self-hosted|servers?|database|Kubernetes|Docker|proxy') },
  { id: 'media', name: 'الألعاب والوسائط', t: /^(game.*|godot.*|unity.*|3d.*|video.*|audio.*|music.*|image.*|graphics|emulat.*|ffmpeg|rendering|animation)$/, w: w('games?|video|audio|3D|music|emulator|images?') },
  { id: 'hw', name: 'العتاد والروبوتات', t: /^(esp32.*|arduino|raspberry-pi.*|robot.*|iot|embedded.*|firmware|fpga|drones?|hardware|ros2?|home-assistant.*)$/, w: w('firmware|robots?|robotics|ESP32|hardware|microcontroller') },
  { id: 'learn', name: 'تعلّم ومراجع', t: /^(awesome.*|tutorials?|courses?|education|roadmap|interview.*|books?|cheatsheet|algorithms|learning|guide|resources)$/, w: w('course|guide|handbook|tutorial|curated list|cheat ?sheet|roadmap') },
];
export function category(r) {
  const text = `${r.n.split('/')[1].replace(/[-_]/g, ' ')} ${r.d || ''}`; let best = null, top = 0;
  for (const c of CATS) {
    const t = Math.min(3, (r.tp || []).filter((x) => c.t.test(x)).length);
    const m = Math.min(c.weak ? 1 : 2, new Set((text.match(new RegExp(c.w.source, 'gi')) || []).map((x) => x.toLowerCase())).size);
    const score = t * 3 + m + (t ? c.plus || 0 : 0);
    if (score > top) { top = score; best = c.id; }
  }
  return best;
}

/* ---------- نوع المشروع: للسطر العربي المبني من كلماتنا ---------- */
const KINDS = [
  ['ext', /browser extension|chrome extension|firefox add-?on|userscript/i, /^(chrome|browser|firefox)-extension/],
  ['mobile', /\b(android|ios|iphone) app\b/i, /^(android-app|ios-app)$/],
  ['mcp', /\bMCP server\b/i, /^mcp-server/],
  ['cli', /\b(cli|command[- ]line|tui|terminal (tool|app|ui))\b/i, /^(cli|tui|command-line.*)$/],
  ['list', /\b(curated list|awesome list|collection of|list of)\b/i, /^awesome(-list)?$/],
  ['learn', /\b(course|tutorial|handbook|roadmap|cheat ?sheet)\b/i, /^(tutorial|course|roadmap)$/],
  ['lib', /\b(library|framework|sdk|toolkit|bindings)\b/i, /^(library|framework|sdk)$/],
  ['model', /\b((language|foundation|diffusion|speech|vision|open-weights?) model|weights)\b/i, /^(foundation-models?|llm-model)$/],
  ['desk', /\bdesktop app|for (macos|windows)\b/i, /^desktop-app/],
];
export function kind(r) {
  const text = `${r.d || ''}`;
  for (const [id, re, tp] of KINDS) if (re.test(text) || (r.tp || []).some((x) => tp.test(x))) return id;
  return 'any';
}

/* ---------- لماذا ظهر ---------- */
const MILES = [100000, 50000, 10000, 5000, 1000];
/** days: نجوم كل يوم، الأقدم أولاً، حتى آخر يوم مكتمل. g1/g7: الكسب. يرجع [[رقم القاعدة, ...قيم]] مرتبة. */
export function reasons(r, now) {
  const out = []; const age = Math.floor((now - Date.parse(r.c)) / DAY); const d = r.days || [];
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  if (age <= 7 && r.s >= LIMITS.newStars) out.push(['born', r.s]);
  else if (age > 7 && age < LIMITS.newDays && r.s >= LIMITS.newStars) out.push(['young', r.s]);
  if (age >= 365 && r.g7 >= 100 && d.length >= 63) {
    const weeks = []; for (let i = 1; i <= 8; i++) weeks.push(sum(d.slice(-7 * (i + 1), -7 * i)));
    const med = weeks.sort((a, b) => a - b), m = Math.round((med[3] + med[4]) / 2);
    if (r.g7 >= 3 * Math.max(m, 1)) out.push(['back', r.g7, m]);
  }
  if (age > 8 && r.g1 >= 50 && r.g7 > r.g1) { const mean = (r.g7 - r.g1) / 6; if (r.g1 >= 3 * mean) out.push(['spike', r.g1, Math.round(r.g1 / Math.max(mean, 1))]); }
  const end = r.s0 ?? r.s, was = end - (r.g7 || 0);
  if (age >= LIMITS.newDays && was >= 500 && r.g7 >= was * 0.2) out.push(['grow', Math.round((r.g7 / was) * 100), was, end]);
  if (r.rl && !r.rl.pre && /^v?\d+\.0\.0$/.test(r.rl.t) && now - Date.parse(r.rl.at) <= 7 * DAY && r.g7 >= 50) out.push(['major', r.rl.t, r.rl.at]);
  if (age >= LIMITS.newDays && r.g7 > 0) {
    const m = MILES.find((x) => end >= x && was < x);
    if (m) { let s = end, day = 0; for (let i = d.length - 1; i >= 0 && s - d[i] >= m; i--) { s -= d[i]; day++; } out.push(['mile', m, day + 1]); }
  }
  if (age >= 60 && d.length >= 28) { const k = [0, 1, 2, 3].map((i) => sum(d.slice(d.length - 7 * (4 - i), d.length - 7 * (3 - i) || undefined))); if (k.every((x) => x >= 100) && k[3] >= k[0] * 0.8) out.push(['steady', k[3]]); }
  if (r.first) out.push(['first', r.k]);
  if (r.g7 > 0 && age > 8 && r.g7 < r.s * 0.95) out.push(['week', r.g7]);
  return out.slice(0, 3);
}

/* ---------- تنبيهات محايدة ---------- */
export function cautions(r, now) {
  const out = [];
  if (!r.lc) out.push('nolicense'); else if (r.lc === 'NOASSERTION') out.push('oddlicense');
  if (r.oc && now - Date.parse(r.oc) < 30 * DAY) out.push('newowner');
  if (r.s >= 1000 && r.f < r.s * 0.03 && r.i <= 5) out.push('quietstars');
  if (r.s >= 100 && r.f > r.s * 0.5) out.push('manyforks');
  if (now - Date.parse(r.p) > 180 * DAY) out.push('idle');
  if (now - Date.parse(r.c) < 60 * DAY && /\bCVE-\d{4}-\d+|\bexploit|\b0-?day\b/i.test(r.n + ' ' + r.d)) out.push('cve');
  return out;
}

/* ---------- الترتيب ---------- */
export const scoreUp = (gain, r) => gain / Math.sqrt(r.s + 1000);
export const scoreNew = (r, now) => r.s / Math.max(1, (now - Date.parse(r.c)) / DAY) / Math.sqrt(r.s + 1000);
/** يطبق حد المالك وحد المجال، ويرجع أول n. ما أُخر بسبب حد المجال يكمل القائمة إن نقصت. */
export function pick(list, n, { perCat = 0 } = {}) {
  const own = {}, cat = {}, out = [], late = [];
  for (const r of list) {
    const o = r.n.split('/')[0].toLowerCase(); if ((own[o] || 0) >= LIMITS.perOwner) continue;
    // الحد لكل 25 صفاً: الأوائل متنوعون، والبقية بعدهم
    const lim = perCat * Math.ceil((out.length + 1) / 25);
    if (perCat && r.k && (cat[r.k] || 0) >= lim) { late.push(r); continue; }
    own[o] = (own[o] || 0) + 1; cat[r.k] = (cat[r.k] || 0) + 1; out.push(r); if (out.length >= n) break;
  }
  for (const r of late) { if (out.length >= n) break; const o = r.n.split('/')[0].toLowerCase(); if ((own[o] || 0) < LIMITS.perOwner) { own[o] = (own[o] || 0) + 1; out.push(r); } }
  return out;
}
