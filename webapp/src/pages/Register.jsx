import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";

export default function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    age: "",
    email: "",
    password: ""
  });

  const [blurThreshold, setBlurThreshold] = useState(0.5);
  const [rewriteThreshold, setRewriteThreshold] = useState(0.9);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const onChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");

    if (rewriteThreshold < blurThreshold) {
      setError("Rewrite threshold must be greater than or equal to blur threshold.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          password: form.password,
          age: Number(form.age),
          blur_threshold: blurThreshold,
          rewrite_threshold: rewriteThreshold
        })
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data?.detail || "Registration failed");
        setLoading(false);
        return;
      }

      // OPTIONAL: if your backend returns user_id on register, store it.
      // If not returned, we will login after register in next step.
      if (data.user_id) {
        localStorage.setItem("user", JSON.stringify({ user_id: data.user_id, email: form.email.trim() }));
      } else {
        localStorage.setItem("user", JSON.stringify({ email: form.email.trim() }));
      }

      localStorage.setItem("minToxicity", String(blurThreshold));
      localStorage.setItem("rewriteToxicity", String(rewriteThreshold));

      navigate("/dashboard");
    } catch (err) {
      setError("Backend not reachable. Please start FastAPI server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrap">
      <div className="card auth-card">
        <h1 className="auth-title">Create your account</h1>
        <p className="auth-sub">Enable protection and track toxic content stats.</p>

        <form onSubmit={handleRegister} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <input
            className="input"
            name="name"
            placeholder="Full Name"
            value={form.name}
            onChange={onChange}
            required
          />

          <input
            className="input"
            name="age"
            type="number"
            placeholder="Age"
            value={form.age}
            onChange={onChange}
            required
          />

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

          {/* Blur threshold */}
          <div>
            <div className="muted" style={{ fontSize: 12, marginBottom: 6 }}>
              Minimum toxicity score (blur): <b>{blurThreshold.toFixed(2)}</b>
            </div>

            <div className="threshold-row">
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={blurThreshold}
                onChange={(e) => setBlurThreshold(Number(e.target.value))}
              />
              <input
                className="input number-box"
                type="number"
                min="0"
                max="1"
                step="0.01"
                value={blurThreshold}
                onChange={(e) => {
                  const v = Math.max(0, Math.min(1, Number(e.target.value)));
                  setBlurThreshold(v);
                }}
              />
            </div>
          </div>

          {/* Rewrite threshold */}
          <div>
            <div className="muted" style={{ fontSize: 12, marginBottom: 6 }}>
              Rewrite toxicity score: <b>{rewriteThreshold.toFixed(2)}</b>
            </div>

            <div className="threshold-row">
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={rewriteThreshold}
                onChange={(e) => setRewriteThreshold(Number(e.target.value))}
              />
              <input
                className="input number-box"
                type="number"
                min="0"
                max="1"
                step="0.01"
                value={rewriteThreshold}
                onChange={(e) => {
                  const v = Math.max(0, Math.min(1, Number(e.target.value)));
                  setRewriteThreshold(v);
                }}
              />
            </div>
          </div>

          {error && (
            <div style={{ color: "#ff6b6b", fontSize: 12 }}>
              {error}
            </div>
          )}

          <button className="btn btn-primary" type="submit" disabled={loading}>
            {loading ? "Creating..." : "Create Account"}
          </button>

          <div className="muted" style={{ fontSize: 12 }}>
            Already registered? <Link to="/login">Login</Link>
          </div>
        </form>
      </div>
    </div>
  );
}
