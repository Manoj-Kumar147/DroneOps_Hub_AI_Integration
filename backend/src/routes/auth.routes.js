const router = require("express").Router();
const ctrl = require("../controllers/auth.controller");

/**
 * @openapi
 * /api/auth/google:
 *   post:
 *     summary: Google login (ID token) -> JWT tokens
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [idToken]
 *             properties:
 *               idToken:
 *                 type: string
 *                 description: Google ID token (credential from Google Sign-In)
 *                 example: "eyJhbGciOiJSUzI1NiIsImtpZCI6..."
 *     responses:
 *       200:
 *         description: Tokens + user
 */
router.post("/google", ctrl.googleLogin);

/**
 * @openapi
 * /api/auth/refresh:
 *   post:
 *     summary: Refresh access token
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [refreshToken]
 *             properties:
 *               refreshToken:
 *                 type: string
 *                 example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
 *     responses:
 *       200:
 *         description: New access token
 */
router.post("/refresh", ctrl.refresh);

/**
 * @openapi
 * /api/auth/logout:
 *   post:
 *     summary: Logout (invalidate refresh token)
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [refreshToken]
 *             properties:
 *               refreshToken:
 *                 type: string
 *                 example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
 *     responses:
 *       200:
 *         description: Logged out
 */
router.post("/logout", ctrl.logout);

/**
 * @openapi
 * /api/auth/signup:
 *   post:
 *     summary: Signup with email and password
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               name:
 *                 type: string
 *                 example: Manoj Kumar
 *               email:
 *                 type: string
 *                 example: manoj@gmail.com
 *               password:
 *                 type: string
 *                 example: Test@12345
 *     responses:
 *       201:
 *         description: User created successfully
 */
router.post("/signup", ctrl.signup);

/**
 * @openapi
 * /api/auth/login:
 *   post:
 *     summary: Login with email and password
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email:
 *                 type: string
 *                 example: manoj@gmail.com
 *               password:
 *                 type: string
 *                 example: Test@12345
 *     responses:
 *       200:
 *         description: Login successful
 */
router.post("/login", ctrl.login);

module.exports = router;
