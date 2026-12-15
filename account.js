import { createClient } from "@supabase/supabase-js";
const url = "https://bazluhugdrklyrlkrkbz.supabase.co";
const key = "sb_publishable_h1cu7tBVmMcGkA-JYs_OTg_ijAl0Inj";
const db = createClient(url, key, { auth: { flowType: "pkce" } });
let user = null,
  synced = false,
  message = "",
  revision = 0;
const bucket = () => (user ? "passed:" + user.id : "completed");
export const loggedIn = () => !!user;
export function progress() {
  try {
    return JSON.parse(localStorage.getItem(bucket()) || "[]");
  } catch {
    return [];
  }
}
function save(ids) {
  localStorage.setItem(bucket(), JSON.stringify([...new Set(ids)]));
}
async function sync() {
  if (!user) return;
  const token = ++revision,
    uid = user.id;
  synced = false;
  const { data, error } = await db
    .from("lesson_progress")
    .select("lesson_id")
    .eq("student_id", uid);
  if (token !== revision) return;
  if (!error) {
    const remote = data.map((row) => row.lesson_id);
    const pending = progress().filter((id) => !remote.includes(id));
    save([...remote, ...pending]);
    synced = true;
    for (const id of pending) {
      if (token !== revision) return;
      const result = await db
        .from("lesson_progress")
        .insert({ student_id: uid, lesson_id: id });
      if (result.error && result.error.code !== "23505") synced = false;
    }
  }
  if (token === revision && location.hash === "#profile")
    document.querySelector("#sync").textContent = syncStatus();
}
const syncStatus = () =>
  synced
    ? "Progress synced with Supabase."
    : "Progress saved on this device. Cloud sync pending.";
export function complete(id) {
  save([...progress(), id]);
  void sync();
}
export function connect(render) {
  db.auth.onAuthStateChange((event, session) => {
    const next = session?.user ?? null;
    if (user?.id === next?.id) return;
    revision++;
    user = next;
    synced = false;
    setTimeout(async () => {
      render();
      await sync();
      await loadStudy();
      if (location.hash === "#profile" || location.hash === "#academy")
        render();
    }, 0);
  });
  if (
    new URLSearchParams(location.search).has("code") ||
    location.search.includes("error=")
  ) {
    db.auth.getSession().then(({ data }) => {
      if (!data.session)
        message = "Sign-in could not finish. Please try again.";
      history.replaceState(null, "", location.pathname + "#profile");
      render();
    });
  }
  window.addEventListener("online", () => sync());
}
export function profile() {
  const card = document.querySelector("article");
  const panel = document.createElement("article");
  card.before(panel);
  if (user) {
    card.querySelector("form").hidden = true;
    card.querySelector("p").hidden = true;
    card.querySelector("#student").textContent =
      user.user_metadata.full_name || user.email || "Student";
    panel.innerHTML =
      '<h3>Student account</h3><p id="email"></p><p id="sync" role="status"></p><div class="row"><button id="retry">Sync progress</button><button id="out">Sign out</button></div>';
    panel.querySelector("#email").textContent = user.email;
    panel.querySelector("#sync").textContent = syncStatus();
    panel.querySelector("#retry").onclick = async () => {
      await sync();
      await loadStudy();
      if (location.hash === "#profile") window.onhashchange();
    };
    panel.querySelector("#out").onclick = async () => {
      const { error } = await db.auth.signOut({ scope: "local" });
      if (error)
        panel.querySelector("#sync").textContent =
          "Could not sign out. Check your connection.";
    };
    return;
  }
  panel.innerHTML =
    '<h3>Save progress across devices</h3><p>Signed-in and guest progress are kept separate.</p><button class="primary" id="google">Continue with Google</button><p role="status"></p>';
  const status = panel.lastElementChild,
    button = panel.querySelector("button");
  status.textContent = message;
  button.onclick = async () => {
    button.disabled = true;
    status.textContent = "Checking Google sign-in…";
    try {
      const response = await fetch(url + "/auth/v1/settings", {
        headers: { apikey: key },
        signal: AbortSignal.timeout(8000),
      });
      if (!response.ok) throw Error();
      if (!(await response.json()).external?.google) {
        status.textContent =
          "Google sign-in is awaiting provider setup. You can continue as a guest.";
        return;
      }
      const { error } = await db.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: location.origin + "/" },
      });
      if (error) throw error;
    } catch {
      status.textContent =
        "Unable to reach sign-in. Guest lessons are available.";
    } finally {
      button.disabled = false;
    }
  };
}
const studyKey = () => "study:" + bucket();
export const events = () =>
  JSON.parse(localStorage.getItem(studyKey()) || "[]");
export function record(lesson, kind, payload) {
  const row = {
    id: crypto.randomUUID(),
    lesson,
    kind,
    payload,
    recorded_at: new Date().toISOString(),
    pending: !!user,
  };
  localStorage.setItem(studyKey(), JSON.stringify([row, ...events()]));
  if (user) void pushStudy(row, user.id);
}
async function pushStudy(row, uid) {
  const { pending, ...fields } = row;
  const { error } = await db
    .from("study_events")
    .insert({ ...fields, student_id: uid });
  if (uid === user?.id && (!error || error.code === "23505"))
    localStorage.setItem(
      studyKey(),
      JSON.stringify(
        events().map((e) => (e.id === row.id ? { ...e, pending: false } : e)),
      ),
    );
}
async function loadStudy() {
  if (!user) return;
  let uid = user.id;
  const { data, error } = await db
    .from("study_events")
    .select("id,kind,payload,recorded_at,lesson")
    .eq("student_id", uid)
    .order("recorded_at", { ascending: false })
    .limit(1000);
  if (error || uid !== user?.id) return;
  let items = [
    ...new Map([...events(), ...data].map((e) => [e.id, e])).values(),
  ].sort((a, b) => b.recorded_at.localeCompare(a.recorded_at));
  localStorage.setItem(studyKey(), JSON.stringify(items));
  for (let row of items)
    if (row.pending && user?.id === uid) await pushStudy(row, uid);
}
