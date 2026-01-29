const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema(
  {
    orgId: { type: String, default: "org_default", index: true },
    siteId: { type: String, default: "site_default", index: true },

    provider: { type: String, enum: ["google"], default: "google" },

    // Google "sub" (unique user id)
    googleSub: { type: String, unique: true, sparse: true, index: true }, 

    email: { type: String, required: true, lowercase: true, trim: true, unique: true, index: true },
    name: { type: String, default: "" },
    picture: { type: String, default: "" },

    role: { type: String, enum: ["ADMIN", "OPERATOR", "VIEWER"], default: "VIEWER", index: true },
    passwordHash: { type: String, default: null }, // for normal auth

    // Store refresh token hash (NOT raw token)
    refreshTokenHash: { type: String, default: null },
    refreshTokenIssuedAt: { type: Date, default: null },

    lastLoginAt: { type: Date, default: null }
  },
  { timestamps: true }
);

UserSchema.index({ orgId: 1, email: 1 });

module.exports = mongoose.model("User", UserSchema);
