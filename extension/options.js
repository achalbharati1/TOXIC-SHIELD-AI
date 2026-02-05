const BASE = "http://127.0.0.1:8000";

function $(id) { return document.getElementById(id); }

async function api(path, method, body) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  const raw = await res.text();
  let data;
  try { data = JSON.parse(raw); } catch { data = { raw }; }

  if (!res.ok) throw new Error(data.detail || data.error || raw);
  return data;
}

async function loadSettings() {
  const { blurThreshold = 0.5, rewriteThreshold = 0.9, authUser = null } =
    await chrome.storage.sync.get(["blurThreshold", "rewriteThreshold", "authUser"]);

  $("blurThreshold").value = blurThreshold;
  $("rewriteThreshold").value = rewriteThreshold;

  $("blurVal").innerText = blurThreshold.toFixed(2);
  $("rewriteVal").innerText = rewriteThreshold.toFixed(2);

  $("logoutBtn").style.display = authUser ? "inline-block" : "none";
  $("authHint").innerText = authUser ? `Logged in as ${authUser.email}` : "Not logged in";
}

document.addEventListener("DOMContentLoaded", async () => {
  await loadSettings();

  $("blurThreshold").addEventListener("input", (e) => $("blurVal").innerText = Number(e.target.value).toFixed(2));
  $("rewriteThreshold").addEventListener("input", (e) => $("rewriteVal").innerText = Number(e.target.value).toFixed(2));

  $("saveSettings").onclick = async () => {
    const blur = Number($("blurThreshold").value);
    const rewrite = Number($("rewriteThreshold").value);

    if (rewrite < blur) return alert("Rewrite threshold must be >= Blur threshold");

    await chrome.storage.sync.set({ blurThreshold: blur, rewriteThreshold: rewrite });
    alert("Saved!");
  };

  $("registerBtn").onclick = async () => {
    try {
      const payload = {
        name: $("name").value,
        email: $("email").value,
        password: $("password").value,
        age: Number($("age").value || 0),
        blur_threshold: Number($("blurThreshold").value),
        rewrite_threshold: Number($("rewriteThreshold").value),
      };

      const data = await api("/auth/register", "POST", payload);

      // If backend returns token
      const token = data.token || data.access_token;
      if (token) await chrome.storage.sync.set({ authToken: token });

      await chrome.storage.sync.set({ authUser: { email: payload.email, name: payload.name } });
      $("authHint").innerText = "Registered ✅";
      await loadSettings();
    } catch (e) {
      $("authHint").innerText = `Register failed: ${e.message}`;
    }
  };

  $("loginBtn").onclick = async () => {
    try {
      const payload = { email: $("email").value, password: $("password").value };
      const data = await api("/auth/login", "POST", payload);

      const token = data.token || data.access_token;
      if (!token) throw new Error("No token returned from backend");

      await chrome.storage.sync.set({ authToken: token, authUser: { email: payload.email } });
      $("authHint").innerText = "Logged in ✅";
      await loadSettings();
    } catch (e) {
      $("authHint").innerText = `Login failed: ${e.message}`;
    }
  };

  $("logoutBtn").onclick = async () => {
    await chrome.storage.sync.remove(["authUser", "authToken"]);
    $("authHint").innerText = "Logged out";
    await loadSettings();
  };
});
