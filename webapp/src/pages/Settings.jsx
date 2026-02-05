import Navbar from "../components/Navbar";
import { useEffect, useState } from "react";

export default function Settings() {
  const [blur, setBlur] = useState(0.5);
  const [rewrite, setRewrite] = useState(0.9);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  const getUserId = () => {
    try {
      const u = JSON.parse(localStorage.getItem("user") || "{}");
      return u.user_id;
    } catch {
      return null;
    }
  };

  useEffect(() => {
    const userId = getUserId();
    if (!userId) {
      setErr("Not logged in. Please login again.");
      setLoading(false);
      return;
    }

    const fetchSettings = async () => {
      setErr("");
      setMsg("");
      try {
        const res = await fetch(`/api/user/settings/${userId}`);
        const data = await res.json();

        if (!res.ok) {
          setErr(data?.detail || "Failed to load settings");
          setLoading(false);
          return;
        }

        setBlur(Number(data.blur_threshold));
        setRewrite(Number(data.rewrite_threshold));

        // keep localStorage in sync
        localStorage.setItem("minToxicity", String(data.blur_threshold));
        localStorage.setItem("rewriteToxicity", String(data.rewrite_threshold));
      } catch {
        setErr("Backend not reachable. Start FastAPI server.");
      } finally {
        setLoading(false);
      }
    };

    fetchSettings();
  }, []);

  const save = async () => {
    setErr("");
    setMsg("");

    if (rewrite < blur) {
      setErr("Rewrite threshold must be >= Blur threshold");
      return;
    }

    const userId = getUserId();
    if (!userId) {
      setErr("Not logged in. Please login again.");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch(`/api/user/settings/${userId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          blur_threshold: blur,
          rewrite_threshold: rewrite
        })
      });

      const data = await res.json();

      if (!res.ok) {
        setErr(data?.detail || "Failed to save settings");
        setSaving(false);
        return;
      }

      // keep localStorage in sync (login page uses it)
      localStorage.setItem("minToxicity", String(blur));
      localStorage.setItem("rewriteToxicity", String(rewrite));

      setMsg("Settings saved successfully ✅");
    } catch {
      setErr("Backend not reachable. Start FastAPI server.");
    } finally {
      setSaving(false);
    }
  };

  const resetDefaults = () => {
    setBlur(0.5);
    setRewrite(0.9);
    setMsg("");
    setErr("");
  };

  return (
    <>
      <Navbar />
      <div className="container">
        <h2 className="page-title">Settings</h2>

        <div className="card section">
          <div className="section-title">Toxicity thresholds</div>
          <p className="muted" style={{ marginTop: 6 }}>
            Blur toxic content above the minimum score. Rewrite content above the rewrite score.
          </p>

          {loading ? (
            <p className="muted" style={{ marginTop: 10 }}>Loading settings...</p>
          ) : (
            <>
              <div style={{ marginTop: 14 }}>
                <div className="muted" style={{ fontSize: 12, marginBottom: 6 }}>
                  Blur threshold: <b>{blur.toFixed(2)}</b>
                </div>

                <div className="threshold-row">
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    value={blur}
                    onChange={(e) => setBlur(Number(e.target.value))}
                  />
                  <input
                    className="input number-box"
                    type="number"
                    min="0"
                    max="1"
                    step="0.01"
                    value={blur}
                    onChange={(e) =>
                      setBlur(Math.max(0, Math.min(1, Number(e.target.value))))
                    }
                  />
                </div>
              </div>

              <div style={{ marginTop: 14 }}>
                <div className="muted" style={{ fontSize: 12, marginBottom: 6 }}>
                  Rewrite threshold: <b>{rewrite.toFixed(2)}</b>
                </div>

                <div className="threshold-row">
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    value={rewrite}
                    onChange={(e) => setRewrite(Number(e.target.value))}
                  />
                  <input
                    className="input number-box"
                    type="number"
                    min="0"
                    max="1"
                    step="0.01"
                    value={rewrite}
                    onChange={(e) =>
                      setRewrite(Math.max(0, Math.min(1, Number(e.target.value))))
                    }
                  />
                </div>
              </div>

              {err && (
                <div style={{ color: "#ff6b6b", fontSize: 12, marginTop: 12 }}>
                  {err}
                </div>
              )}

              {msg && (
                <div style={{ color: "#2ecc71", fontSize: 12, marginTop: 12 }}>
                  {msg}
                </div>
              )}

              <div style={{ marginTop: 16, display: "flex", gap: 10 }}>
                <button className="btn btn-primary" onClick={save} disabled={saving}>
                  {saving ? "Saving..." : "Save settings"}
                </button>

                <button className="btn btn-ghost" onClick={resetDefaults} disabled={saving}>
                  Reset defaults
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
}
