import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { pool } from "../db/pool.js";

export const COOKIE_NAME = "tour_session";

export function cookieOptions() {
  return {
    httpOnly: true,
    secure: env.cookieSecure,
    sameSite: env.cookieSameSite,
    path: "/api",
  };
}

export function createSession(res, user) {
  const token = jwt.sign({ sub: String(user.id) }, env.jwtSecret, {
    expiresIn: "7d",
    issuer: env.jwtIssuer,
    audience: env.jwtAudience,
  });
  res.cookie(COOKIE_NAME, token, {
    ...cookieOptions(),
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

export function publicUser(user) {
  return { id: String(user.id), name: user.name, email: user.email };
}

export async function requireAuth(req, res, next) {
  const token = req.cookies?.[COOKIE_NAME];
  if (!token) {
    return res.status(401).json({ message: "Please sign in to continue." });
  }

  let payload;
  try {
    payload = jwt.verify(token, env.jwtSecret, {
      issuer: env.jwtIssuer,
      audience: env.jwtAudience,
    });
  } catch {
    return res.status(401).json({ message: "Your session has expired. Please sign in again." });
  }

  if (typeof payload.sub !== "string" || !/^\d+$/.test(payload.sub)) {
    return res.status(401).json({ message: "Your session is invalid. Please sign in again." });
  }

  try {
    const result = await pool.query(
      "SELECT id, name, email FROM users WHERE id = $1",
      [payload.sub],
    );
    if (!result.rowCount) {
      return res.status(401).json({ message: "Your account could not be found. Please sign in again." });
    }
    req.user = result.rows[0];
    return next();
  } catch (error) {
    return next(error);
  }
}
