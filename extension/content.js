// extension/content.js

function canUseRuntime() {
  return typeof chrome !== "undefined" && chrome?.runtime?.sendMessage;
}

// --- helpers ---
function isBadTag(el) {
  const tag = (el.tagName || "").toLowerCase();
  return [
    "script", "style", "noscript", "meta", "link", "svg",
    "input", "textarea", "select", "option", "button",
    "canvas", "video", "audio"
  ].includes(tag);
}

function isVisible(el) {
  if (!el) return false;
  const style = window.getComputedStyle(el);
  if (style.display === "none" || style.visibility === "hidden" || style.opacity === "0") return false;
  const rect = el.getBoundingClientRect();
  return rect.width > 0 && rect.height > 0;
}

function getText(el) {
  return (el.innerText || "").replace(/\s+/g, " ").trim();
}

function blurElement(el) {
  el.style.filter = "blur(6px)";
  el.style.transition = "filter 0.15s";
  el.setAttribute("data-toxicshield", "blurred");

  el.addEventListener("mouseenter", () => (el.style.filter = "blur(0px)"), { passive: true });
  el.addEventListener("mouseleave", () => (el.style.filter = "blur(6px)"), { passive: true });
}

function markChecked(el) {
  el.setAttribute("data-toxicshield-checked", "1");
}

function isChecked(el) {
  return el.getAttribute("data-toxicshield-checked") === "1";
}

async function getSettingsSafe() {
  if (!canUseRuntime()) return { enabled: false, blurThreshold: 0.5, rewriteThreshold: 0.9 };

  try {
    const settings = await chrome.runtime.sendMessage({ type: "GET_SETTINGS" });
    return settings || { enabled: true, blurThreshold: 0.5, rewriteThreshold: 0.9 };
  } catch {
    return { enabled: true, blurThreshold: 0.5, rewriteThreshold: 0.9 };
  }
}

// --- main logic ---
async function processElement(el, settings) {
  if (!canUseRuntime()) return;
  if (!el || isChecked(el)) return;
  if (isBadTag(el)) return;
  if (!isVisible(el)) return;

  if (el.children && el.children.length > 25) {
    markChecked(el);
    return;
  }

  const text = getText(el);
  if (text.length < 3 || text.length > 300) {
    markChecked(el);
    return;
  }

  markChecked(el);

  let res;
  try {
    res = await chrome.runtime.sendMessage({ type: "SCORE_TEXT", text });
  } catch {
    // extension reloaded / context invalidated
    return;
  }

  if (!res || res.error) return;

  const score = Number(res.toxicity_score || 0);
  const action = (res.action || "").toLowerCase(); // allow / blur / rewrite

  if (action === "blur") {
    blurElement(el);
    try { await chrome.runtime.sendMessage({ type: "INCREMENT_TOXIC" }); } catch {}
    return;
  }

  if (action === "rewrite") {
    if (res.rewritten_text) {
      el.innerText = res.rewritten_text;
      el.style.filter = "none";
      el.setAttribute("data-toxicshield", "rewritten");
      try { await chrome.runtime.sendMessage({ type: "INCREMENT_REWRITTEN" }); } catch {}
    } else {
      blurElement(el);
      try { await chrome.runtime.sendMessage({ type: "INCREMENT_TOXIC" }); } catch {}
    }
    return;
  }

  // fallback: use thresholds
  if (score >= settings.blurThreshold) {
    blurElement(el);
    try { await chrome.runtime.sendMessage({ type: "INCREMENT_TOXIC" }); } catch {}

    if (score >= settings.rewriteThreshold && res.rewritten_text) {
      el.innerText = res.rewritten_text;
      el.style.filter = "none";
      el.setAttribute("data-toxicshield", "rewritten");
      try { await chrome.runtime.sendMessage({ type: "INCREMENT_REWRITTEN" }); } catch {}
    }
  }
}

async function scan() {
  const settings = await getSettingsSafe();
  if (!settings?.enabled) return;

  const candidates = document.querySelectorAll("p, span, div, li, article, section");

  let processed = 0;
  const MAX_PER_SCAN = 80;

  for (const el of candidates) {
    if (processed >= MAX_PER_SCAN) break;
    if (!el) continue;
    if (isChecked(el)) continue;
    if (isBadTag(el)) continue;

    await processElement(el, settings);
    processed++;
  }
}

// debounce scans
let scanTimer = null;
function scheduleScan() {
  if (scanTimer) return;
  scanTimer = setTimeout(async () => {
    scanTimer = null;
    await scan();
  }, 300);
}

const observer = new MutationObserver(() => scheduleScan());
observer.observe(document.documentElement, { childList: true, subtree: true });

scan();