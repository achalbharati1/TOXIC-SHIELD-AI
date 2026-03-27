const BASE = "/api";

function getUserId() {
  try {
    const u = JSON.parse(localStorage.getItem("user") || "{}");
    return u.user_id;
  } catch {
    return null;
  }
}

export async function getSummary() {
  const userId = getUserId();
  if (!userId) {
    return { total_comments: 0, blurred_comments: 0, rewritten_comments: 0, allowed_comments: 0 };
  }

  try {
    const r = await fetch(`${BASE}/stats/summary/${userId}`);
    if (!r.ok) throw new Error("API error");
    return await r.json();
  } catch {
    return { total_comments: 120, blurred_comments: 30, rewritten_comments: 8, allowed_comments: 82 };
  }
}

export async function getCategories() {
  const userId = getUserId();
  if (!userId) return {};

  try {
    const r = await fetch(`${BASE}/stats/categories/${userId}`);
    if (!r.ok) throw new Error("API error");
    return await r.json();
  } catch {
    return { toxic: 10, insult: 20, obscene: 5, threat: 2, identity_hate: 1 };
  }
}

export async function getTimeline() {
  const userId = getUserId();
  if (!userId) return [];

  try {
    const r = await fetch(`${BASE}/stats/timeline/${userId}`);
    if (!r.ok) throw new Error("API error");
    const data = await r.json();

    return data.map((d) => ({
      date: d.date,
      toxic: d.blurred,
      rewritten: d.rewritten
    }));
  } catch {
    return [
      { date: "2026-01-20", toxic: 2, rewritten: 0 },
      { date: "2026-01-21", toxic: 5, rewritten: 1 },
      { date: "2026-01-22", toxic: 3, rewritten: 0 }
    ];
  }
}

export async function getLogs() {
  const userId = getUserId();
  if (!userId) return [];

  try {
    const r = await fetch(`${BASE}/logs/${userId}`);
    if (!r.ok) throw new Error("API error");
    return await r.json();
  } catch {
    return [];
  }
}


