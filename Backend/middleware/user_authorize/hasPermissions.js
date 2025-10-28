import { isLoggedIn } from "./isLoggedIn.js";
import debug from "debug";

const debugAuth = debug("app:hasPermissions.js");
import * as database from "../../database.js";

//- Checks Permission Level

function hasPermission(permission) {
  return async (req, res, next) => {
    if (!req.auth.permissions[permission] && req.auth.permissions[permission] != false) {
      console.log(req.auth.permissions[permission]);
      return res
        .status(500)
        .json({ location: "hasPermission Check", error: `Permission: "${permission}" doesn't exist` });
    } else {
      if (req.auth.permissions[permission] == true) {
        return next();
      } else {
        return res.status(401).json({ error: "Current User Doesn't have Permission!" });
      }
    }
  };
}

export { hasPermission };
