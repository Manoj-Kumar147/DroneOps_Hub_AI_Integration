const { verifyAccessToken } = require("../utils/jwt");

function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;

  if (!token) return res.status(401).json({ error: "Missing access token" });

  try {
    const decoded = verifyAccessToken(token);
    req.user = decoded; // { userId, role, orgId, email }
    return next();
  } catch (e) {
    return res.status(401).json({ error: "Invalid/expired access token" });
  }
}

function requireRole(roles = []) {
  return (req, res, next) => {
    const role = req.user?.role;
    if (!role) return res.status(401).json({ error: "Unauthorized" });
    if (!roles.includes(role)) return res.status(403).json({ error: "Forbidden" });
    return next();
  };
}

module.exports = { requireAuth, requireRole };
