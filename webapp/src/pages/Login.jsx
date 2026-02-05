import { Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";

export default function Login() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "",
    password: ""
  });

  const [threshold, setThreshold] = useState(0.5);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const onChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  useEffect(() => {
    const saved = localStorage.getItem("minToxicity");
    if (saved) setThreshold(Number(saved));
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    email: form.email.trim(),
    password: form.password
  })
});


      const data = await res.json();

      if (!res.ok) {
        setError(data?.detail || "Invalid email or password");
        setLoading(false);
        return;
      }

      // Store user session
      localStorage.setItem(
        "user",
        JSON.stringify({
          user_id: data.user_id,
          email: form.email.trim()
        })
      );

      // OPTIONAL: fetch user thresholds (recommended)
      try {
        const tRes = await fetch(
          `/api/user/settings/${userId}`
        );
        const tData = await tRes.json();

        localStorage.setItem("minToxicity", String(tData.blur_threshold));
        localStorage.setItem("rewriteToxicity", String(tData.rewrite_threshold));
        setThreshold(tData.blur_threshold);
      } catch {}

      navigate("/dashboard");
    } catch (err) {
      setError("Backend not reachable. Start FastAPI server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrap">
      <div className="card auth-card">
        <h1 className="auth-title">Welcome back</h1>
        <p className="auth-sub">
          Login to manage your Toxic Shield AI protection and analytics.
        </p>

        <form onSubmit={handleLogin} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <input
            className="input"
            name="email"
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={onChange}
            required
          />

          <input
            className="input"
            name="password"
            type="password"
            placeholder="Password"
            value={form.password}
            onChange={onChange}
            required
          />

          <div className="muted" style={{ fontSize: 12 }}>
            Minimum toxicity score (blur): <b>{threshold.toFixed(2)}</b>
          </div>

          {error && (
            <div style={{ color: "#ff6b6b", fontSize: 12 }}>
              {error}
            </div>
          )}

          <button className="btn btn-primary" type="submit" disabled={loading}>
            {loading ? "Logging in..." : "Login"}
          </button>

          <div className="muted" style={{ fontSize: 12 }}>
            Don’t have an account? <Link to="/register">Create account</Link>
          </div>
        </form>
      </div>
    </div>
  );
}
