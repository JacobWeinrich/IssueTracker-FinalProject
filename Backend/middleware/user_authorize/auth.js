import jwt from "jsonwebtoken";

function parseAuthHeader(authHeader, authSecret) {
  if (authHeader) {
    const space = authHeader.indexOf(` `);
    if (space > 0) {
      const authType = authHeader.substring(0, space);
      const authToken = authHeader.substring(space + 1).trim();
      if (authType === "Bearer") {
        try {
          return jwt.verify(authToken, authSecret);
        } catch (error) {
          console.log(`Invalid Token`);
        }
      } else {
        console.log(`Unsupported Auth Type`);
      }
    }
  }
}

function parseAuthCookie(authCookie, authSecret) {
  try {
    return jwt.verify(authCookie, authSecret);
  } catch (err) {
    console.log(`Invalid Token`);
  }
}

function handleAuth(req, res, authSecret, authTokenName, authOptions) {
  if (req.headers) {
    const authHeader = req.headers["authorization"] || req.headers[`Authorization`];
    if (authHeader) {
      return parseAuthHeader(authHeader, authSecret);
    }
  }
  if (authTokenName && req.cookies) {
    const authCookie = req.cookies[authTokenName];
    if (authCookie) {
      const auth = parseAuthCookie(authCookie, authSecret);
      if (authOptions && auth) {
        res.cookie(authTokenName, authCookie, authOptions);
      }
      return auth;
    }
  }
}

function auth() {
  const authSecret = process.env.AUTH_SECRET || null;
  const authTokenName = process.env.AUTH_TOKEN_NAME || null;
  const authOptions = { httpOnly: true, maxAge: process.env.AUTH_COOKIE_MAX_AGE } || null;
  if (!authSecret) {
    throw new Error("Secret is Required!");
  }

  return (req, res, next) => {
    const auth = handleAuth(req, res, authSecret, authTokenName, authOptions);
    if (auth) {
      req.auth = auth;
    }
    return next();
  };
}

export { auth };
