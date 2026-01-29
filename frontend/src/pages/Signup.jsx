import React, { useState } from "react";
import { signupEmail } from "../api/auth";
import { setSession } from "../auth/authStorage";
import { useNavigate, Link } from "react-router-dom";

export default function Signup() {
  const nav = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSignup(e) {
    e.preventDefault();
    setErr("");
    setLoading(true);
    try {
      const res = await signupEmail(form);
      setSession(res);
      nav("/");
    } catch (e) {
      setErr(e?.response?.data?.error || "Signup failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl bg-white border shadow-sm p-6">
        <h1 className="text-xl font-semibold">Create Account</h1>
        <p className="text-sm text-gray-600 mt-1">Sign up for DroneOps Hub</p>

        {err ? <div className="mt-4 text-sm text-red-600">{err}</div> : null}

        <form className="mt-4 space-y-3" onSubmit={onSignup}>
          <div>
            <label className="text-sm font-medium">Name</label>
            <input
              className="mt-1 w-full border rounded-lg px-3 py-2"
              value={form.name}
              onChange={(e) => setForm((s) => ({ ...s, name: e.target.value }))}
              placeholder="Manoj"
            />
          </div>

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
              placeholder="Min 8 characters"
              required
            />
          </div>

          <button
            disabled={loading}
            className="w-full rounded-lg bg-gray-900 text-white py-2 text-sm font-medium hover:opacity-90 disabled:opacity-60"
          >
            {loading ? "Creating..." : "Sign up"}
          </button>
        </form>

        <p className="mt-4 text-sm text-gray-600">
          Already have an account?{" "}
          <Link className="text-gray-900 font-medium underline" to="/login">
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}
