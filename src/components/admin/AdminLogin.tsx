"use client";

import { useState } from "react";
import { Lock } from "lucide-react";

export default function AdminLogin() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    const json = await res.json().catch(() => ({}));
    setLoading(false);
    if (json.ok) window.location.reload();
    else setError(json.error || "Could not sign in.");
  }

  return (
    <div className="container">
      <div className="admin-login">
        <form className="offer-card" onSubmit={submit}>
          <div className="offer-kicker">OwnerSight Dashboard</div>
          <h3 className="stage-title" style={{ display: "flex", alignItems: "center", gap: 8, justifyContent: "center" }}>
            <Lock size={18} /> Team sign in
          </h3>
          <div className="field-group">
            <div>
              <label htmlFor="adminPw">Password</label>
              <input
                id="adminPw"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoFocus
              />
            </div>
            {error && <div className="field-error">{error}</div>}
            <button type="submit" className="cta-btn" disabled={loading}>
              <span className="cta-btn-main">{loading ? "Signing in..." : "Sign in"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
