// // async function refresh() {
// //   const { toxicCount = 0, rewrittenCount = 0 } =
// //     await chrome.storage.local.get(["toxicCount", "rewrittenCount"]);

// //   const { enabled = true } =
// //     await chrome.storage.sync.get(["enabled"]);

// //   document.getElementById("toxicCount").innerText = toxicCount;
// //   document.getElementById("rewrittenCount").innerText = rewrittenCount;

// //   const toggle = document.getElementById("enabledToggle");
// //   toggle.checked = enabled;
// // }

// // document.addEventListener("DOMContentLoaded", async () => {
// //   await refresh();

// //   document.getElementById("openOptions").onclick = () => chrome.runtime.openOptionsPage();

// //   document.getElementById("resetCounts").onclick = async () => {
// //     await chrome.storage.local.set({ toxicCount: 0, rewrittenCount: 0 });
// //     refresh();
// //   };

// //   document.getElementById("enabledToggle").onchange = async (e) => {
// //     await chrome.storage.sync.set({ enabled: e.target.checked });
// //   };
// // });

// function $(id) { return document.getElementById(id); }

// async function loadCounts() {
//   const { toxicCount = 0, rewrittenCount = 0 } =
//     await chrome.storage.local.get(["toxicCount", "rewrittenCount"]);
//   $("toxicCount").innerText = toxicCount;
//   $("rewrittenCount").innerText = rewrittenCount;
// }

// async function loadToggle() {
//   const { enabled = true } = await chrome.storage.sync.get(["enabled"]);
//   $("enabledToggle").checked = enabled;
// }

// document.addEventListener("DOMContentLoaded", async () => {
//   await loadCounts();
//   await loadToggle();

//   $("enabledToggle").addEventListener("change", async (e) => {
//     await chrome.storage.sync.set({ enabled: e.target.checked });
//   });

//   $("openOptions").onclick = () => chrome.runtime.openOptionsPage();

//   $("resetCounts").onclick = async () => {
//     await chrome.runtime.sendMessage({ type: "RESET_COUNTS" });
//     await loadCounts();
//   };
// });


function $(id) { return document.getElementById(id); }

async function loadUI() {
  // counts
  const { toxicCount = 0, rewrittenCount = 0 } =
    await chrome.storage.local.get(["toxicCount", "rewrittenCount"]);

  // settings
  const { enabled = true, apiBase = "http://127.0.0.1:8000", userId = "" } =
    await chrome.storage.sync.get(["enabled", "apiBase", "userId"]);

  // fill UI
  $("enabled").checked = enabled;
  $("apiBase").value = apiBase;
  $("userId").value = userId;

  // stats (you can change "total" logic if you want)
  $("total").innerText = toxicCount + rewrittenCount;
  $("blurred").innerText = toxicCount;
  $("rewritten").innerText = rewrittenCount;

  $("error").innerText = "";
}

document.addEventListener("DOMContentLoaded", async () => {
  await loadUI();

  $("enabled").addEventListener("change", async (e) => {
    await chrome.storage.sync.set({ enabled: e.target.checked });
  });

  $("save").addEventListener("click", async () => {
    try {
      const apiBase = $("apiBase").value.trim();
      const userId = $("userId").value.trim();

      await chrome.storage.sync.set({ apiBase, userId });
      $("error").innerText = "Saved ✅";
      setTimeout(() => ($("error").innerText = ""), 1200);
    } catch (e) {
      $("error").innerText = String(e.message || e);
    }
  });

  $("reset").addEventListener("click", async () => {
    await chrome.runtime.sendMessage({ type: "RESET_COUNTS" });
    await loadUI();
  });
});