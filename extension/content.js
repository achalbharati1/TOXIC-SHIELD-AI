// function blurElement(el) {
//   el.style.filter = "blur(6px)";
//   el.style.transition = "filter 0.15s";
//   el.setAttribute("data-toxicshield", "blurred");

//   // hover reveal
//   el.addEventListener("mouseenter", () => (el.style.filter = "blur(0px)"));
//   el.addEventListener("mouseleave", () => (el.style.filter = "blur(6px)"));
// }

// async function processElement(el, blurThreshold, rewriteThreshold) {
//   if (!el || el.getAttribute("data-toxicshield-checked")) return;
//   el.setAttribute("data-toxicshield-checked", "1");

//   const text = (el.innerText || "").trim();
//   if (text.length < 3 || text.length > 300) return;

//   const res = await chrome.runtime.sendMessage({ type: "SCORE_TEXT", text });
//   if (!res || res.error) return;

//   const score = res.toxicity_score;

//   if (score >= blurThreshold) {
//     blurElement(el);
//     chrome.runtime.sendMessage({ type: "INCREMENT_TOXIC" });

//     // rewrite behavior (Phase 2: you’ll return rewritten_text from backend)
//     if (score >= rewriteThreshold && res.rewritten_text) {
//       el.innerText = res.rewritten_text;
//       el.style.filter = "none";
//       el.setAttribute("data-toxicshield", "rewritten");
//       chrome.runtime.sendMessage({ type: "INCREMENT_REWRITTEN" });
//     }
//   }
// }

// async function scan() {
//   const settings = await chrome.runtime.sendMessage({ type: "GET_SETTINGS" });
//   if (!settings.enabled) return;

//   const { blurThreshold, rewriteThreshold } = settings;

//   // Start generic. Later optimize with site selectors.
//   const candidates = document.querySelectorAll("p, span, div");
//   for (const el of candidates) {
//     if (el.innerText && el.innerText.trim().length) {
//       await processElement(el, blurThreshold, rewriteThreshold);
//     }
//   }
// }

// const observer = new MutationObserver(() => scan());
// observer.observe(document.documentElement, { childList: true, subtree: true });
// scan();

function blurElement(el) {
  el.style.filter = "blur(6px)";
  el.style.transition = "filter 0.15s";
  el.setAttribute("data-toxicshield", "blurred");

  el.addEventListener("mouseenter", () => (el.style.filter = "blur(0px)"));
  el.addEventListener("mouseleave", () => (el.style.filter = "blur(6px)"));
}

async function processElement(el, blurThreshold, rewriteThreshold) {
  if (!el || el.getAttribute("data-toxicshield-checked")) return;
  el.setAttribute("data-toxicshield-checked", "1");

  const text = (el.innerText || "").trim();
  if (text.length < 3 || text.length > 300) return;

  const res = await chrome.runtime.sendMessage({ type: "SCORE_TEXT", text });
  if (!res || res.error) return;

  const score = Number(res.toxicity_score || 0);

  if (score >= blurThreshold) {
    blurElement(el);
    chrome.runtime.sendMessage({ type: "INCREMENT_TOXIC" });

    if (score >= rewriteThreshold && res.rewritten_text) {
      el.innerText = res.rewritten_text;
      el.style.filter = "none";
      el.setAttribute("data-toxicshield", "rewritten");
      chrome.runtime.sendMessage({ type: "INCREMENT_REWRITTEN" });
    }
  }
}

async function scan() {
  const settings = await chrome.runtime.sendMessage({ type: "GET_SETTINGS" });
  if (!settings?.enabled) return;

  const { blurThreshold, rewriteThreshold } = settings;

  const candidates = document.querySelectorAll("p, span, div");

  let processed = 0;
  const MAX_PER_SCAN = 60;

  for (const el of candidates) {
    if (processed >= MAX_PER_SCAN) break;
    if (el.innerText && el.innerText.trim().length) {
      await processElement(el, blurThreshold, rewriteThreshold);
      processed++;
    }
  }
}

const observer = new MutationObserver(() => scan());
observer.observe(document.documentElement, { childList: true, subtree: true });
scan();
