// Shared helpers for the group game. Uses the public anon key only; all writes go through
// token-checked database functions (trivia_*), and row-level security blocks direct writes.
const SB_URL = "https://lhholquyjzvikancakzq.supabase.co";
const SB_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxoaG9scXV5anp2aWthbmNha3pxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU4OTI1MDMsImV4cCI6MjExMTQ2ODUwM30.AWCRyoQazEFlVeKsUshLlwayjH_ByfdLHEpmEFPnSkc";
const sb = supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: false } });
const L = "ABCDE";
const DUR = { mc: 20, vote: 20 };
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fmt = n => Number(n || 0).toLocaleString("en-US");
const ord = n => n + (["th","st","nd","rd"][(n % 100 > 10 && n % 100 < 14) ? 0 : (n % 10 < 4 ? n % 10 : 0)] || "th");

let clockOffset = 0;
async function syncClock() {
  try {
    const t0 = Date.now(); const { data } = await sb.rpc("trivia_now"); const t1 = Date.now();
    if (data) clockOffset = new Date(data).getTime() - (t0 + t1) / 2;
  } catch (e) {}
}
const serverNow = () => Date.now() + clockOffset;
function secondsLeft(room) {
  if (!room || room.phase !== "question" || !room.duration_s || !room.opened_at) return null;
  return Math.max(0, (new Date(room.opened_at).getTime() + room.duration_s * 1000 - serverNow()) / 1000);
}

async function fetchState(code) {
  const [r, p] = await Promise.all([
    sb.from("trivia_rooms").select("*").eq("code", code).maybeSingle(),
    sb.from("trivia_players").select("id,name,score,joined_at,avatar_v").eq("room_code", code).order("joined_at")
  ]);
  let answers = [];
  if (r.data && r.data.q_key) {
    const a = await sb.from("trivia_answers").select("player_id,choice,elapsed_ms,points").eq("room_code", code).eq("q_key", r.data.q_key);
    answers = a.data || [];
  }
  return { room: r.data, players: p.data || [], answers, error: r.error || p.error };
}

// Realtime plus a slow poll as a safety net, so a dropped connection never stalls the game.
function watchRoom(code, onChange) {
  let t = null;
  const kick = () => { clearTimeout(t); t = setTimeout(onChange, 120); };
  sb.channel("trivia-" + code)
    .on("postgres_changes", { event: "*", schema: "public", table: "trivia_rooms", filter: "code=eq." + code }, kick)
    .on("postgres_changes", { event: "*", schema: "public", table: "trivia_players", filter: "room_code=eq." + code }, kick)
    .on("postgres_changes", { event: "*", schema: "public", table: "trivia_answers", filter: "room_code=eq." + code }, kick)
    .subscribe();
  setInterval(onChange, 3000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) onChange(); });
}

// Cartoon faces: fetched per room only when a player's picture version changes.
const AV = {}, avSeen = {};
async function loadAvatars(code, players) {
  if (!players.some(p => (avSeen[p.id] ?? -1) !== (p.avatar_v || 0))) return;
  const { data, error } = await sb.rpc("trivia_room_avatars", { p_code: code });
  if (error) return;
  const got = {}; (data || []).forEach(r => { got[r.player_id] = r.img; });
  players.forEach(p => { avSeen[p.id] = p.avatar_v || 0; if (got[p.id]) AV[p.id] = got[p.id]; else delete AV[p.id]; });
}
const initials = n => String(n || "?").trim().split(/\s+/).map(w => w[0]).join("").slice(0, 2).toUpperCase();
function face(id, name, cls) {
  return AV[id] ? `<img class="av ${cls || ""}" src="${esc(AV[id])}" alt="">` : `<span class="av ini ${cls || ""}">${esc(initials(name))}</span>`;
}

function ranked(players) {
  const list = [...players].sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
  let rank = 0, prev = null;
  list.forEach((p, i) => { if (p.score !== prev) { rank = i + 1; prev = p.score; } p.rank = rank; });
  return list;
}
function pctRows(answers, names) {
  const t = tally(answers), total = names.reduce((n, k) => n + (t[k] || 0), 0);
  const rows = names.map(n => ({ n, c: t[n] || 0, p: total ? Math.round((t[n] || 0) / total * 100) : 0, total }));
  return names.length > 5 ? rows.filter(x => x.c).sort((x, y) => y.c - x.c) : rows;
}
function tally(answers) { const m = {}; answers.forEach(a => m[a.choice] = (m[a.choice] || 0) + 1); return m; }
function answerText(s) { return s.q.opts ? (Array.isArray(s.q.a) ? s.q.a.map(k => `${L[k]}) ${s.q.opts[k]}`).join(" and ") : `${L[s.q.a]}) ${s.q.opts[s.q.a]}`) : s.q.ans; }
// Pick-two questions: q.a is a list of right letters, and an answer is saved as "0,1"
function isRightK(q, k) { return Array.isArray(q.a) ? q.a.includes(k) : k === q.a; }
function choiceHas(c, k) { return String(c).split(",").includes(String(k)); }

// Loose match of a typed answer against a question's accepted answers (q.accept).
// Ignores case, accents, punctuation, spacing and "the/a/an", and allows small typos.
function normAns(s) {
  return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/&/g, " and ").replace(/['\u2019]/g, "").replace(/[^a-z0-9]+/g, " ")
    .split(" ").filter(w => w && !["the", "a", "an"].includes(w)).join(" ");
}
function editDist(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}
function matchOpen(q, text) {
  if (!q || q.noauto || !q.accept || !q.accept.length) return false;
  const g = normAns(text); if (!g) return false;
  const gw = g.split(" "), gs = g.replace(/ /g, "");
  return q.accept.some(t => {
    const n = normAns(t); if (!n) return false;
    const tol = n.length <= 3 ? 0 : n.length <= 6 ? 1 : 2;
    if ((" " + g + " ").includes(" " + n + " ")) return true;                 // the term appears in the guess
    if (editDist(gs, n.replace(/ /g, "")) <= tol) return true;                 // whole guess, spacing ignored
    const k = n.split(" ").length;                                            // any run of words, with a small typo
    for (let i = 0; i + k <= gw.length; i++) if (editDist(gw.slice(i, i + k).join(" "), n) <= tol) return true;
    return false;
  });
}

// "Who did it?" votes: the most-voted name(s) win 500 points for coming clean.
function confessWinners(answers, names) {
  const rows = pctRows(answers, names).filter(x => x.c);
  if (!rows.length) return [];
  const m = Math.max(...rows.map(x => x.c));
  return rows.filter(x => x.c === m).map(x => x.n);
}
function andList(a) { return a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1]; }
function confessHTML(w) {
  return w.length
    ? `<div class="confess"><div class="big">${esc(andList(w))} ${w.length > 1 ? "get" : "gets"} 500 points</div><div>for finally coming clean!</div></div>`
    : `<div class="confess"><div class="big">Nobody voted</div><div>The piano keeps its secret.</div></div>`;
}

// "Name all of them": count how many names on q.roll a typed list gets (typos, nicknames and any order are fine).
function rollCount(q, text) {
  if (!q || !q.roll) return 0;
  const toks = normAns(String(text || "").replace(/\./g, "")).split(" ").filter(w => w && w !== "and");
  const entries = q.roll.map(e => e.split("|").map((x, i) => normAns(i ? x : x.replace(/\(.*?\)/g, ""))).filter(Boolean)
    .concat((e.match(/\((.*?)\)/) || [, ""])[1] ? [normAns(e.match(/\((.*?)\)/)[1])] : []));
  const used = entries.map(() => false); let n = 0;
  toks.forEach(t => {
    let k = entries.findIndex((al, i) => !used[i] && al.includes(t));
    if (k < 0) {
      let best = -1, bd = 99;
      entries.forEach((al, i) => { if (used[i]) return; al.forEach(a => { const tol = a.length <= 3 ? 0 : a.length <= 6 ? 1 : 2; const d = editDist(t, a); if (d <= tol && d < bd) { bd = d; best = i; } }); });
      k = best;
    }
    if (k >= 0) { used[k] = true; n++; }
  });
  return n;
}
const rollName = e => e.split("|")[0];
const ROLL_PTS = 25;
// Mom's call on a vote: the host's pick (room.correct), or the choice that already carries points
function momChoice(room, answers) { return (room && room.correct) || ((answers || []).find(a => a.points > 0) || {}).choice || null; }   // points for each right name on the "Name them all" questions
// Answer picture(s): img can be one path or a list shown side by side.
function picsHTML(img, maxh, mt) {
  const a = Array.isArray(img) ? img : [img];
  if (a.length === 1) return `<img src="${esc(a[0])}" alt="" style="display:block;max-width:100%;max-height:${maxh};width:auto;height:auto;border-radius:10px;margin:${mt} auto 0">`;
  return `<div style="display:flex;gap:10px;justify-content:center;align-items:flex-start;margin-top:${mt}">${a.map(s => `<img src="${esc(s)}" alt="" style="display:block;max-width:${Math.floor(100 / a.length) - 2}%;max-height:${maxh};width:auto;height:auto;border-radius:10px">`).join("")}</div>`;
}

function memoryWall(answers, players, mine) {
  const nm = id => (players.find(p => p.id === id) || {}).name || "";
  const list = (answers || []).filter(a => (a.choice || "").trim()).slice().sort((x, y) => x.elapsed_ms - y.elapsed_ms);
  if (!list.length) return `<p class="sub">No memories came in. Go around the room and share them out loud!</p>`;
  return `<div class="memwall">${list.map(a => `<div class="mem ${a.player_id === mine ? "mine" : ""}"><div class="who">${face(a.player_id, nm(a.player_id))}<span>${esc(nm(a.player_id))}</span></div><div class="tx">${esc(a.choice)}</div></div>`).join("")}</div>`;
}
// Points each player scored in one round of about 20 questions (from their answers), cached once loaded.
const ROUND_PTS = {};
function roundPoints(code, s, onReady) {
  const k = code + ":" + s.gi;
  if (ROUND_PTS[k]) return ROUND_PTS[k];
  if (ROUND_PTS[k] === undefined) {
    ROUND_PTS[k] = null;
    sb.from("trivia_answers").select("player_id,points").eq("room_code", code).in("q_key", s.keys).then(({ data }) => {
      const m = {}; (data || []).forEach(a => { m[a.player_id] = (m[a.player_id] || 0) + (a.points || 0); });
      ROUND_PTS[k] = m; if (onReady) onReady();
    });
  }
  return null;
}
function roundRanked(players, pts) { return ranked(players.map(p => Object.assign({}, p, { score: pts[p.id] || 0 }))); }

// Amusement park question: each player types one park per kid; the answer is sent as a JSON list in kid order
function parkList(q, choice) {
  try { const a = JSON.parse(choice); if (Array.isArray(a)) return q.list.map((_, k) => String(a[k] == null ? "" : a[k]).trim()); } catch (e) {}
  return q.list.map((_, k) => k === 0 ? String(choice || "") : "");
}
function parksWall(q, answers, players, meId) {
  return `<div class="parks">${q.list.map((kid, k) => {
    const rows = answers.map(a => ({ p: players.find(x => x.id === a.player_id), t: parkList(q, a.choice)[k] })).filter(x => x.p && x.t);
    return `<div class="pkid"><div class="kid">${esc(kid)}</div>${rows.length ? rows.map(x => `<div class="g${meId && x.p.id === meId ? " mine" : ""}"><span class="by">${esc(x.p.name)}:</span> ${esc(x.t)}</div>`).join("") : `<div class="g none">No guesses</div>`}</div>`;
  }).join("")}</div>`;
}
// Big 3, 2, 1 over the screen, then run fn
let counting = false;
function countdown(fn) {
  if (counting) return; counting = true;
  const el = document.createElement("div"); el.className = "countdown"; document.body.appendChild(el);
  let n = 3; const show = () => { el.innerHTML = `<span>${n}</span>`; };
  show();
  const t = setInterval(() => { n--; if (n > 0) return show(); clearInterval(t); el.remove(); counting = false; fn(); }, 1000);
}
