const API_BASE = "http://127.0.0.1:8000";
const API_PREDICT = `${API_BASE}/predict`;

async function getSettings() {
  const { blurThreshold = 0.5, rewriteThreshold = 0.9, enabled = true } =
    await chrome.storage.sync.get(["blurThreshold", "rewriteThreshold", "enabled"]);
  return { blurThreshold, rewriteThreshold, enabled };
}

async function safeFetchJson(url, options) {
  const res = await fetch(url, options);
  const raw = await res.text();

  let data;
  try { data = JSON.parse(raw); }
  catch { data = { raw }; }

  if (!res.ok) {
    throw new Error(data.detail || data.error || raw || `HTTP ${res.status}`);
  }
  return data;
}

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  (async () => {
    // SETTINGS
    if (msg.type === "GET_SETTINGS") {
      sendResponse(await getSettings());
      return;
    }

    // SCORE TEXT -> BACKEND
    if (msg.type === "SCORE_TEXT") {
      try {
        const { authToken } = await chrome.storage.sync.get(["authToken"]);

        const data = await safeFetchJson(API_PREDICT, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(authToken ? { Authorization: `Bearer ${authToken}` } : {})
          },
          body: JSON.stringify({ text: msg.text })
        });

        sendResponse(data);
      } catch (e) {
        sendResponse({ error: String(e.message || e) });
      }
      return;
    }

    // COUNTERS
    if (msg.type === "INCREMENT_TOXIC") {
      const { toxicCount = 0 } = await chrome.storage.local.get(["toxicCount"]);
      await chrome.storage.local.set({ toxicCount: toxicCount + 1 });
      sendResponse({ ok: true });
      return;
    }

    if (msg.type === "INCREMENT_REWRITTEN") {
      const { rewrittenCount = 0 } = await chrome.storage.local.get(["rewrittenCount"]);
      await chrome.storage.local.set({ rewrittenCount: rewrittenCount + 1 });
      sendResponse({ ok: true });
      return;
    }

    if (msg.type === "RESET_COUNTS") {
      await chrome.storage.local.set({ toxicCount: 0, rewrittenCount: 0 });
      sendResponse({ ok: true });
      return;
    }
  })();

  return true; // keep channel open for async
});
