//- Imports
import express from "express";
import debug from "debug";
import * as dbUsers from "../../modules/usersDB.js";
import { newEdit } from "../../modules/editsDB.js";
import { ObjectId } from "mongodb";
import bcrypt from "bcrypt";
import { bcryptPassword, bcryptCompare } from "../../middleware/password_bcrypt/bcryptPassword.js";
import Joi from "joi";
import {
  issueAuthCookie,
  issueAuthToken,
  removeAuthCookie,
} from "../../middleware/user_authorize/issueAuth.js";
import { validBody } from "../../middleware/validBody.js";
import { validId } from "../../middleware/validId.js";
import { isLoggedIn } from "../../middleware/user_authorize/isLoggedIn.js";
import { hasPermission } from "../../middleware/user_authorize/hasPermissions.js";

//- Import Variables/Setups
const router = express.Router(); // Setup Express Router
const routes = {};
const debugUser = debug("app:UserRouter"); // Setup Debug for user.js

//- App Variables */
//~ user Schema
const newUserSchema = Joi.object({
  fullName: Joi.string().trim().min(1).max(50).required(),
  givenName: Joi.string().trim().min(1).max(25).required(),
  familyName: Joi.string().trim().min(1).max(25).required(),
  // role: Joi.string().trim().min(1).max(25).required(),
  password: Joi.string().trim().min(8).max(50).required(),
  email: Joi.string().trim().email().required(),
});

const updateSelfSchema = Joi.object({
  fullName: Joi.string().trim().min(1).max(50).optional(),
  givenName: Joi.string().trim().min(1).max(25).optional(),
  familyName: Joi.string().trim().min(1).max(25).optional(),
  password: Joi.string().trim().min(8).max(50).optional(),
}).min(1);
const updateUserSchema = Joi.object({
  fullName: Joi.string().trim().min(1).max(50).optional(),
  givenName: Joi.string().trim().min(1).max(25).optional(),
  familyName: Joi.string().trim().min(1).max(25).optional(),
  password: Joi.string().trim().min(8).max(50).optional(),
  role: Joi.array().items(Joi.string().trim()).optional(),
}).min(1);

const searchRoleSchema = Joi.object({
  role: Joi.string().trim().min(1).max(25).required(),
});

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(8).max(50).required(),
});

//- Routes: No Permissions Required

router.get("/loginStatus", (req, res) => {
  if (req.auth) {
    res.status(200).json({ loggedIn: true, name: req.auth.fullName });
  } else {
    res.status(200).json({ loggedIn: false });
  }
});

router.post("/hasPermission", (req, res) => {
  const permission = req.body.permission;

  if (req.auth) {
    debugUser("Has Permission Route Hit");
    debugUser(permission);
    if (!req.auth.permissions[permission] && req.auth.permissions[permission] != false) {
      res.status(200).json({ loggedIn: true, hasPermission: false });
    } else {
      if (req.auth.permissions[permission] == true) {
        res.status(200).json({ loggedIn: true, hasPermission: true, _id: req.auth._id });
      } else {
        res.status(200).json({ loggedIn: true, hasPermission: false, _id: req.auth._id });
      }
    }
  } else {
    res.status(200).json({ loggedIn: false, hasPermission: false });
  }
});

//~ Register User
routes.register = { route: "/register", string: "(./api/user/register)(POST)" };
router.post(
  routes.register.route,
  isLoggedIn(true),
  validBody(routes.register.string, newUserSchema),
  async (req, res) => {
    const routeString = routes.register.string;
    const newUser = req.body;
    try {
      const result = await dbUsers.user_emailExists(newUser.email.toLowerCase());
      if (result != null) {
        // User Already There
        res.status(400).json({
          error: "User Email already in use.",
          code: `400-email`,
          route: routeString,
          email: newUser.email,
        });
      } else {
        // No user found with email

        //Create Date String
        const date = new Date();
        // Hash Password
        const passwordHash = await bcryptPassword(newUser.password);
        // Create User Object
        const addedUser = {
          _id: new ObjectId(),
          createdOn: date,
          email: newUser.email.toLowerCase(),
          password: passwordHash,
          fullName: newUser.fullName,
          givenName: newUser.givenName,
          familyName: newUser.familyName,
          role: [`customer`],
        };
        // Finally Add User
        const result = await dbUsers.user_add(addedUser);
        debugUser(result);
        // Success Response
        if (result.acknowledged == true) {
          const authToken = await issueAuthToken(addedUser);
          await issueAuthCookie(res, authToken);
          addedUser.password = `~Hidden~`;
          res.status(200).json({
            message: `User Successfully Added!`,
            route: routeString,
            code: `200-added`,
            addedUser: addedUser,
            authToken: authToken,
            name: addedUser.fullName,
          });
          newEdit("Users", "Insert/Register", addedUser._id, addedUser, "null");
        } else {
          res.status(400).json({
            message: `User Not Added Added!`,
            route: routeString,
            code: `400-failed`,
            addedUser: addedUser,
          });
        }
      }
    } catch (err) {
      debugUser(`Error at Route: ${routeString}`);
      debugUser(err);
      res.status(500).json({ error: "500 Error", code: `500-error`, route: routeString, error: err });
    }
  }
);

//~ Find Self Info
routes.findSelf = { route: "/me", string: "(./api/user/me)(GET)" };
router.get(routes.findSelf.route, isLoggedIn(), async (req, res) => {
  const routeString = routes.findSelf.string;
  debugUser(`Route Hit: ${routeString}`);
  try {
    const userId = req.auth._id;
    const result = await dbUsers.user_findId(userId);
    if (result != null) {
      //? If User Found!
      const authToken = await issueAuthToken(result);
      issueAuthCookie(res, authToken);
      // removeAuthCookie(res);
      res.status(200).json({
        route: routeString,
        message: "Displaying Current Logged In User.",
        result: result,
      });
    } else {
      // Not Found
      res.status(404).json({ route: routeString, error: `No User found!`, userId: userId });
    }
  } catch (err) {
    debugUser(`Error at Route: ${routeString}`);
    debugUser(err);
    res.status(500).json({ route: routeString, error: "500 Error", error: err });
  }
});

//~ Update Users Info SELF
routes.updateSelf = { route: "/update/me", string: "(./api/user/update/me)(PUT)" };
router.put(
  routes.updateSelf.route,
  isLoggedIn(),
  validBody(routes.updateSelf.string, updateSelfSchema),
  async (req, res) => {
    const routeString = routes.findSelf.string;
    debugUser(`Route Hit: ${routeString}`);
    const userId = req.auth._id;
    const updateBody = req.body;
    try {
      const results = await dbUsers.userUpdate(userId, updateBody);
      if (results.oldUser == null) {
        res.status(404).json({ route: routeString, error: "User Not Found!" });
      } else {
        newEdit("Users", "Update:SELF", userId, results.result, req.auth);
        res.status(200).json({
          route: routeString,
          message: "Updated User Account!",
          UpdatedUser: results.newUser,
        });
      }
    } catch (err) {
      res.status(500).json({ route: routeString, error: "500 Error", error: err.stack });
    }
  }
);

//~ Login User
routes.login = { route: "/login", string: "(./api/user/login)(POST)" };
router.post(routes.login.route, validBody(routes.login.string, loginSchema), async (req, res) => {
  const routeString = routes.login.string;
  const loginData = req.body;

  debugUser(`Route Hit: ${routeString}`);

  try {
    const result = await dbUsers.user_login(loginData.email.toLowerCase());
    if (result == null) {
      removeAuthCookie(res);
      res.status(400).json({
        route: routeString,
        loggedIn: false,
        error: `Invalid Login Credentials Provided. Please Try Again`,
      });
    } else {
      if (await bcryptCompare(loginData.password, result.password)) {
        const authToken = await issueAuthToken(result);
        issueAuthCookie(res, authToken);
        res.status(200).json({
          route: routeString,
          loggedIn: true,
          message: `Login Successful. Welcome Back ${result.fullName}`,
          userId: result._id,
          authToken: authToken,
          name: result.fullName,
        });
      } else {
        removeAuthCookie(res);
        res.status(400).json({
          route: routeString,
          loggedIn: false,
          error: `Invalid Login Credentials Provided. Please Try Again`,
        });
      }
    }
  } catch (err) {
    debugUser(`Error at Route: ${routeString}`);
    debugUser(err);
    res.status(500).json({ route: routeString, loggedIn: null, error: "500 Error", error: err.stack });
  }
});

//~ Logout User
routes.logout = { route: "/logout", string: "(./api/user/logout)(POST)" };
router.post(routes.logout.route, isLoggedIn(), async (req, res) => {
  const routeString = routes.logout.string;
  removeAuthCookie(res);
  res.status(200).json({ message: "You have logged out." });
});

//- Routes: Admin
//! ADMIN Routes Permission level 1

//? List Users
//~ Get All Users - ADMIN
routes.list = { route: "/list", string: "(./api/user/list)(GET:Admin)" };
router.get(routes.list.route, isLoggedIn(), hasPermission("canViewData"), async (req, res) => {
  const routeString = routes.list.string;
  debugUser(`Route Hit: ${routeString}`);

  let { keywords, role, maxAge, minAge, sortBy, sortByInvert, pageNumber, pageSize } = req.query;
  const match = {};
  let sort;

  const today = new Date(); // Get current date and time
  today.setHours(0);
  today.setMinutes(0);
  today.setSeconds(0);
  today.setMilliseconds(0); // Remove time from Date

  const pastMaximumDaysOld = new Date(today); // MaxAge is only one that needs today set to no time
  pastMaximumDaysOld.setDate(pastMaximumDaysOld.getDate() - maxAge);

  const pastMinimumDaysOld = new Date();
  pastMinimumDaysOld.setDate(pastMinimumDaysOld.getDate() - minAge);

  pageNumber = parseInt(pageNumber) || 1;
  pageSize = parseInt(pageSize) || 5;
  const skip = (pageNumber - 1) * pageSize;
  const limit = pageSize;

  try {
    let isSearchValid = true;
    if (keywords) {
      match.$text = { $search: keywords };
    }
    if (role) {
      // console.log(role);
      const validInput = validSearchQuery(searchRoleSchema, "role", role)(req, res);
      if (validInput.valid) {
        match.role = { $eq: role };
      } else {
        isSearchValid = false;
        res.status(400).json({ route: routeString, error: validInput.error.details[0].message });
      }
    }
    if (maxAge && minAge) {
      match.createdOn = { $lte: pastMinimumDaysOld, $gte: pastMaximumDaysOld };
    } else if (minAge) {
      match.createdOn = { $lte: pastMinimumDaysOld };
    } else if (maxAge) {
      match.createdOn = { $gte: pastMaximumDaysOld };
    }
    if (sortBy) {
      console.log(sortBy);
      sort = {};
      let sortOrder = 1;
      if (sortByInvert == "true") {
        sortOrder *= -1;
        console.log("INVERT");
      }
      if (sortBy == "newest") {
        sort["createdOn"] = sortOrder * -1;
      } else if (sortBy == "oldest") {
        sort["createdOn"] = sortOrder;
      } else {
        sort[sortBy] = sortOrder;
      }
    }
    if (isSearchValid) {
      //* Get total count for pagination
      const countPipeline = [{ $match: match }, { $count: "total" }];
      const countResult = await dbUsers.users_list(countPipeline);
      const totalCount = countResult.length > 0 ? countResult[0].total : 0;
      const totalPages = Math.ceil(totalCount / pageSize);

      let pipeline;
      if (sort) {
        pipeline = [{ $match: match }, { $sort: sort }, { $skip: skip }, { $limit: limit }];
      } else {
        pipeline = [{ $match: match }, { $skip: skip }, { $limit: limit }];
      }
      const result = await dbUsers.users_list(pipeline);
      if (result.length != 0) {
        res.status(200).json({ 
          message: "Successfuly Found Users", 
          route: routeString, 
          result: result,
          pagination: {
            currentPage: pageNumber,
            pageSize: pageSize,
            totalCount: totalCount,
            totalPages: totalPages
          }
        });
      } else {
        res.status(404).json({ 
          error: `No Users found!`, 
          route: routeString,
          pagination: {
            currentPage: pageNumber,
            pageSize: pageSize,
            totalCount: 0,
            totalPages: 0
          }
        });
      }
    }
  } catch (err) {
    res.status(500).json({ error: "500 Error", route: routeString, error: err.stack });
  }
});

//~ Get By UserId - ADMIN
routes.findId = { route: "/:userId", string: "(./api/user/:userId)(GET:Admin)" };
router.get(
  routes.findId.route,
  isLoggedIn(),
  hasPermission("canViewData"),
  validId(routes.findId.string, "userId"),
  async (req, res) => {
    const routeString = routes.findId.string;
    const userId = req.params.userId; // Read userId from URL stores in Variable
    debugUser(`Route Hit: ${routeString}`);
    try {
      const result = await dbUsers.user_findId(userId);
      if (result != null) {
        // Found
        res.status(200).json({
          message: "Successfully Found User by Id",
          route: routeString,
          result: result,
        });
      } else {
        // Not Found
        res.status(404).json({ error: `No User found!`, route: routeString, userId: userId });
      }
    } catch (err) {
      debugUser(`Error at Route: ${routeString}`);
      debugUser(err);
      res.status(500).json({ error: "500 Error", route: routeString, error: err });
    }
  }
);

//? Updates & Deletes
//~ Update User by UserId - ADMIN
routes.updateId = { route: "/:userId", string: "(./api/user/:userId)(PUT:Admin)" };
router.put(
  routes.updateId.route,
  isLoggedIn(),
  hasPermission("canEditAnyUser"),
  validId(routes.updateId.string, "userId"),
  validBody(routes.updateId.string, updateUserSchema),
  async (req, res) => {
    const routeString = routes.updateId.string;
    const userId = req.params.userId;
    const reqBody = req.body;
    const results = await dbUsers.userUpdate(userId, reqBody);
    if (results.oldUser == null) {
      res.status(404).json({ error: "No User Found With Id!", userId: userId });
    } else {
      res.status(200).json({
        message: "User Updated!",
        results: results.result,
        user: {
          _id: results.newUser._id,
          email: results.newUser.email,
          FullName: results.newUser.fullName,
          role: results.newUser.role,
        },
      });
      newEdit("Users", "Update:ADMIN", userId, results.result, req.auth);
    }
  }
);
//~ DELETE User by UserID - ADMIN
routes.delete = { route: "/:userId", string: "(./api/user/:userId)(DELETE:Admin)" };
router.delete(
  routes.delete.route,
  isLoggedIn(),
  hasPermission("canEditAnyUser"),
  validId(routes.delete.string, "userId"),
  async (req, res) => {
    const routeString = routes.delete.string;
    debugUser(`Route Hit: ${routeString}`);
    const userId = req.params.userId; // Read userId from URL stores in Variable

    try {
      const results = await dbUsers.user_delete(userId);
      if (results.user == null) {
        res.status(404).json({ route: routeString, error: "User Not Found!", userId: userId });
      } else {
        res.status(200).json({
          route: routeString,
          message: "Successfuly Deleted User",
          result: results.result,
          user: {
            _id: results.user._id,
            email: results.user.email,
            FullName: results.user.fullName,
          },
        });
        newEdit("Users", "Delete:ADMIN", userId, results.result, req.auth);
      }
    } catch (err) {
      res.status(500).json({ route: routeString, error: "500 Error", error: err });
    }
  }
);

//- Exports
export { router as UserRouter };
