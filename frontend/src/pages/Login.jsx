import React, { useState } from "react";
import { GoogleLogin } from "@react-oauth/google";
import { loginEmail, loginGoogle } from "../api/auth";
import { setSession } from "../auth/authStorage";
import { useNavigate, Link } from "react-router-dom";

export default function Login() {
  const nav = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  async function onEmailLogin(e) {
    e.preventDefault();
    setErr("");
    setLoading(true);
    try {
      const res = await loginEmail(form);
      setSession(res);
      nav("/");
    } catch (e) {
      setErr(e?.response?.data?.error || "Login failed");
    } finally {
      setLoading(false);
    }
  }

  async function onGoogleSuccess(credentialResponse) {
    setErr("");
    setLoading(true);
    try {
      const idToken = credentialResponse.credential;
      const res = await loginGoogle(idToken);
      setSession(res);
      nav("/");
    } catch (e) {
      setErr(e?.response?.data?.error || "Google login failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl bg-white border shadow-sm p-6">
        <h1 className="text-xl font-semibold">Login</h1>
        <p className="text-sm text-gray-600 mt-1">Access DroneOps Hub</p>

        {err ? <div className="mt-4 text-sm text-red-600">{err}</div> : null}

        <form className="mt-4 space-y-3" onSubmit={onEmailLogin}>
          <div>
            <label className="text-sm font-medium">Email</label>
            <input
              className="mt-1 w-full border rounded-lg px-3 py-2"
              value={form.email}
              onChange={(e) => setForm((s) => ({ ...s, email: e.target.value }))}
              type="email"
              placeholder="you@example.com"
              required
            />
          </div>

          <div>
            <label className="text-sm font-medium">Password</label>
            <input
              className="mt-1 w-full border rounded-lg px-3 py-2"
              value={form.password}
              onChange={(e) => setForm((s) => ({ ...s, password: e.target.value }))}
              type="password"
              placeholder="********"
              required
            />
          </div>

          <button
            disabled={loading}
            className="w-full rounded-lg bg-gray-900 text-white py-2 text-sm font-medium hover:opacity-90 disabled:opacity-60"
          >
            {loading ? "Signing in..." : "Login"}
          </button>
        </form>

        <div className="mt-4 flex items-center gap-3">
          <div className="h-px bg-gray-200 flex-1" />
          <span className="text-xs text-gray-500">OR</span>
          <div className="h-px bg-gray-200 flex-1" />
        </div>

        <div className="mt-4 flex justify-center">
          <GoogleLogin onSuccess={onGoogleSuccess} onError={() => setErr("Google login failed")} />
        </div>

        <p className="mt-4 text-sm text-gray-600">
          Don’t have an account?{" "}
          <Link className="text-gray-900 font-medium underline" to="/signup">
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
}
