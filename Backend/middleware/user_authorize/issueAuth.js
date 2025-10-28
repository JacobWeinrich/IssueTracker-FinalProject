import jwt from "jsonwebtoken";
import { getPermissions } from "./getPermissions.js";
async function issueAuthToken(user) {
  const perms = await getPermissions(user.role);
  const payload = {
    _id: user._id,
    fullName: user.fullName,
    email: user.email,
    role: user.role,
    permissions: perms,
  };
  const secret = process.env.AUTH_SECRET;
  const options = { expiresIn: process.env.AUTH_TOKEN_EXPIRES_IN };

  const authToken = jwt.sign(payload, secret, options);
  return authToken;
}

async function issueAuthCookie(res, authToken) {
  const cookieOptions = { httpOnly: true, maxAge: process.env.AUTH_COOKIE_MAX_AGE };
  res.cookie(process.env.AUTH_TOKEN_NAME, authToken, cookieOptions);
}

async function removeAuthCookie(res) {
  res.cookie().clearCookie(process.env.AUTH_TOKEN_NAME);
}

export { issueAuthCookie, issueAuthToken, removeAuthCookie };
