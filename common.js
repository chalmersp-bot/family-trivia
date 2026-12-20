// Shared helpers for the group game. Uses the public anon key only; all writes go through
// token-checked database functions (trivia_*), and row-level security blocks direct writes.
const SB_URL = "https://lhholquyjzvikancakzq.supabase.co";
const SB_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxoaG9scXV5anp2aWthbmNha3pxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU4OTI1MDMsImV4cCI6MjExMTQ2ODUwM30.AWCRyoQazEFlVeKsUshLlwayjH_ByfdLHEpmEFPnSkc";
const sb = supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: false } });
const L = "ABCD";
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
function tally(answers) { const m = {}; answers.forEach(a => m[a.choice] = (m[a.choice] || 0) + 1); return m; }
function answerText(s) { return s.q.opts ? `${L[s.q.a]}) ${s.q.opts[s.q.a]}` : s.q.ans; }
