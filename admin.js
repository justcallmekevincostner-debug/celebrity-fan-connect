(() => {
  const $ = (id) => document.getElementById(id);
  const loginPanel = $("login-panel");
  const dashboardPanel = $("dashboard-panel");
  let client;

  function message(id, text) { $(id).textContent = text || ""; }
  function showLogin() { loginPanel.hidden = false; dashboardPanel.hidden = true; }
  function showDashboard() { loginPanel.hidden = true; dashboardPanel.hidden = false; }

  async function init() {
    if (!window.supabase || !window.SUPABASE_URL || window.SUPABASE_URL.startsWith("YOUR_") ||
        !window.SUPABASE_ANON_KEY || window.SUPABASE_ANON_KEY.startsWith("YOUR_")) {
      message("login-message", "Setup needed: add your Supabase project URL and anon/publishable key to supabase-config.js.");
      return;
    }
    client = window.supabase.createClient(window.SUPABASE_URL, window.SUPABASE_ANON_KEY);
    const { data: { session } } = await client.auth.getSession();
    if (session) await verifyAdmin(); else showLogin();
  }

  async function verifyAdmin() {
    const { data: { user } } = await client.auth.getUser();
    if (!user) { showLogin(); return; }
    const { data, error } = await client.from("admin_users").select("user_id").eq("user_id", user.id).maybeSingle();
    if (error || !data) {
      await client.auth.signOut();
      showLogin();
      message("login-message", "This account is not authorized as a site administrator.");
      return;
    }
    showDashboard();
    await loadPosts();
    await loadSubmissions();
  }

  $("login-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    message("login-message", "Signing in…");
    const { error } = await client.auth.signInWithPassword({ email: $("email").value.trim(), password: $("password").value });
    if (error) { message("login-message", error.message); return; }
    await verifyAdmin();
  });

  $("signout-button").addEventListener("click", async () => {
    await client.auth.signOut();
    showLogin();
  });

  function clearForm() {
    $("post-form").reset();
    $("post-id").value = "";
  }
  $("clear-post").addEventListener("click", clearForm);
  $("post-title").addEventListener("input", () => {
    if (!$("post-id").value) $("post-slug").value = $("post-title").value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  });

  $("post-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const id = $("post-id").value;
    const record = {
      title: $("post-title").value.trim(),
      slug: $("post-slug").value.trim(),
      summary: $("post-summary").value.trim(),
      body: $("post-body").value.trim(),
      status: $("post-status").value,
      updated_at: new Date().toISOString()
    };
    const result = id
      ? await client.from("site_posts").update(record).eq("id", id)
      : await client.from("site_posts").insert(record);
    if (result.error) { message("admin-message", result.error.message); return; }
    message("admin-message", "Article saved.");
    clearForm();
    await loadPosts();
  });

  async function loadPosts() {
    const { data, error } = await client.from("site_posts").select("*").order("updated_at", { ascending: false });
    if (error) { $("post-list").textContent = error.message; return; }
    $("post-list").replaceChildren();
    (data || []).forEach((post) => {
      const item = document.createElement("article");
      item.className = "post-item";
      const title = document.createElement("strong"); title.textContent = post.title;
      const meta = document.createElement("small"); meta.textContent = post.status + " · " + post.slug;
      const actions = document.createElement("div"); actions.className = "post-actions";
      const edit = document.createElement("button"); edit.textContent = "Edit"; edit.type = "button";
      edit.addEventListener("click", () => {
        $("post-id").value = post.id; $("post-title").value = post.title; $("post-slug").value = post.slug;
        $("post-summary").value = post.summary; $("post-body").value = post.body; $("post-status").value = post.status;
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
      const remove = document.createElement("button"); remove.textContent = "Delete"; remove.type = "button";
      remove.addEventListener("click", async () => {
        if (!window.confirm("Delete this article?")) return;
        const { error: deleteError } = await client.from("site_posts").delete().eq("id", post.id);
        if (deleteError) message("admin-message", deleteError.message); else { message("admin-message", "Article deleted."); await loadPosts(); }
      });
      actions.append(edit, remove); item.append(title, meta, actions); $("post-list").append(item);
    });
    if (!data?.length) $("post-list").textContent = "No articles yet.";
  }

  async function loadSubmissions() {
    const { data, error } = await client.from("fan_submissions").select("*").order("created_at", { ascending: false }).limit(50);
    if (error) { $("submission-list").textContent = "No submissions table or permission available."; return; }
    $("submission-list").replaceChildren();
    (data || []).forEach((submission) => {
      const item = document.createElement("article"); item.className = "post-item";
      const title = document.createElement("strong"); title.textContent = submission.display_name;
      const body = document.createElement("p"); body.textContent = submission.message;
      const status = document.createElement("small"); status.textContent = submission.status;
      item.append(title, body, status); $("submission-list").append(item);
    });
    if (!data?.length) $("submission-list").textContent = "No fan submissions.";
  }

  init().catch((error) => { showLogin(); message("login-message", error.message); });
})();