const crypto = require("crypto");
const { OAuth2Client } = require("google-auth-library");
const User = require("../models/User");
const { signAccessToken, signRefreshToken, verifyRefreshToken } = require("../utils/jwt");
const bcrypt = require("bcryptjs");

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

function sha256(input) {
  return crypto.createHash("sha256").update(input).digest("hex");
}

function normalizeEmail(email) {
  return String(email || "").trim().toLowerCase();
}


// POST /api/auth/google
async function googleLogin(req, res) {
  try {
    const { idToken } = req.body;
    if (!idToken) return res.status(400).json({ error: "idToken is required" });

    const ticket = await googleClient.verifyIdToken({
      idToken,
      audience: process.env.GOOGLE_CLIENT_ID
    });

    const payload = ticket.getPayload();
    // payload fields: sub, email, name, picture
    const googleSub = payload?.sub;
    const email = payload?.email;

    if (!googleSub || !email) return res.status(400).json({ error: "Invalid Google token payload" });

    // Optional: bootstrap admins using env
    const adminEmails = (process.env.ADMIN_EMAILS || "")
      .split(",")
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);

    let user = await User.findOne({ googleSub });

    if (!user) {
      user = await User.create({
        googleSub,
        email: email.toLowerCase(),
        name: payload?.name || "",
        picture: payload?.picture || "",
        role: adminEmails.includes(email.toLowerCase()) ? "ADMIN" : "VIEWER",
        lastLoginAt: new Date()
      });
    } else {
      user.email = email.toLowerCase();
      user.name = payload?.name || user.name;
      user.picture = payload?.picture || user.picture;
      user.lastLoginAt = new Date();
      await user.save();
    }

    // Issue tokens
    const accessToken = signAccessToken({
      userId: user._id.toString(),
      role: user.role,
      orgId: user.orgId,
      siteId: user.siteId,
      email: user.email
    });

    const refreshToken = signRefreshToken({
      userId: user._id.toString()
    });

    // Store refresh token hash (security)
    user.refreshTokenHash = sha256(refreshToken);
    user.refreshTokenIssuedAt = new Date();
    await user.save();

    return res.json({
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        picture: user.picture,
        role: user.role
      },
      accessToken,
      refreshToken
    });
  } catch (err) {
    console.error("googleLogin error:", err);
    return res.status(401).json({ error: "Google authentication failed" });
  }
}

// POST /api/auth/refresh
async function refresh(req, res) {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) return res.status(400).json({ error: "refreshToken is required" });

    const decoded = verifyRefreshToken(refreshToken);
    const userId = decoded?.userId;
    if (!userId) return res.status(401).json({ error: "Invalid refresh token" });

    const user = await User.findById(userId);
    if (!user || !user.refreshTokenHash) return res.status(401).json({ error: "Refresh token not recognized" });

    if (sha256(refreshToken) !== user.refreshTokenHash) {
      return res.status(401).json({ error: "Refresh token mismatch" });
    }

    const accessToken = signAccessToken({
      userId: user._id.toString(),
      role: user.role,
      orgId: user.orgId,
      siteId: user.siteId,
      email: user.email
    });

    return res.json({ accessToken });
  } catch (err) {
    console.error("refresh error:", err);
    return res.status(401).json({ error: "Invalid/expired refresh token" });
  }
}

// POST /api/auth/logout
async function logout(req, res) {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) return res.status(400).json({ error: "refreshToken is required" });

    const decoded = verifyRefreshToken(refreshToken);
    const userId = decoded?.userId;

    if (userId) {
      await User.findByIdAndUpdate(userId, { refreshTokenHash: null, refreshTokenIssuedAt: null });
    }

    return res.json({ ok: true });
  } catch (err) {
    // even if token invalid, treat as logged out
    return res.json({ ok: true });
  }
}

// POST /api/auth/signup
async function signup(req, res) {
  try {
    const { email, password, name } = req.body;

    const normEmail = normalizeEmail(email);
    if (!normEmail) return res.status(400).json({ error: "email is required" });
    if (!password || password.length < 8) {
      return res.status(400).json({ error: "password must be at least 8 characters" });
    }

    // prevent duplicate email
    const exists = await User.findOne({ email: normEmail });
    if (exists) return res.status(409).json({ error: "Email already registered" });

    const passwordHash = await bcrypt.hash(password, 12);

    // Optional: bootstrap admin using ADMIN_EMAILS
    const adminEmails = (process.env.ADMIN_EMAILS || "")
      .split(",")
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);

    const user = await User.create({
      email: normEmail,
      name: name || "",
      passwordHash,
      role: adminEmails.includes(normEmail) ? "ADMIN" : "VIEWER",
      lastLoginAt: new Date()
    });

    const accessToken = signAccessToken({
      userId: user._id.toString(),
      role: user.role,
      orgId: user.orgId,
      siteId: user.siteId,
      email: user.email
    });

    const refreshToken = signRefreshToken({ userId: user._id.toString() });

    user.refreshTokenHash = sha256(refreshToken);
    user.refreshTokenIssuedAt = new Date();
    await user.save();

    return res.status(201).json({
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        picture: user.picture,
        role: user.role
      },
      accessToken,
      refreshToken
    });
  } catch (err) {
    console.error("signup error:", err);
    return res.status(500).json({ error: "Signup failed" });
  }
}

// POST /api/auth/login
async function login(req, res) {
  try {
    const { email, password } = req.body;

    const normEmail = normalizeEmail(email);
    if (!normEmail) return res.status(400).json({ error: "email is required" });
    if (!password) return res.status(400).json({ error: "password is required" });

    const user = await User.findOne({ email: normEmail });
    if (!user) return res.status(401).json({ error: "Invalid credentials" });

    // if user was created via Google only
    if (!user.passwordHash) {
      return res.status(401).json({ error: "This email uses Google login. Please sign in with Google." });
    }

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(401).json({ error: "Invalid credentials" });

    user.lastLoginAt = new Date();
    await user.save();

    const accessToken = signAccessToken({
      userId: user._id.toString(),
      role: user.role,
      orgId: user.orgId,
      siteId: user.siteId,
      email: user.email
    });

    const refreshToken = signRefreshToken({ userId: user._id.toString() });

    user.refreshTokenHash = sha256(refreshToken);
    user.refreshTokenIssuedAt = new Date();
    await user.save();

    return res.json({
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        picture: user.picture,
        role: user.role
      },
      accessToken,
      refreshToken
    });
  } catch (err) {
    console.error("login error:", err);
    return res.status(500).json({ error: "Login failed" });
  }
}

module.exports = { googleLogin, refresh, logout, signup, login };