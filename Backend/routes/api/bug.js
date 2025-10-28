//- Imports
//? Debug Imports
import debug from "debug";
//? Express Setup
import express from "express";
//? DataBase Import (Bugs)
import * as dbBugs from "../../modules/bugsDB.js";
//? Middleware
import Joi from "joi";
import { validBody } from "../../middleware/validBody.js";
import { validId } from "../../middleware/validId.js";
import { validIdBody } from "../../middleware/validIdBody.js";
import { validSearchQuery } from "../../middleware/validSearchQuery.js";
import { isLoggedIn } from "../../middleware/user_authorize/isLoggedIn.js";
import { hasAnyRole } from "../../middleware/user_authorize/hasAnyRole.js";
import { hasRole } from "../../middleware/user_authorize/hasRole.js";
import { hasPermission } from "../../middleware/user_authorize/hasPermissions.js";
//? Edit Logging
import { newEdit } from "../../modules/editsDB.js";
//? Routers
import { CommentRouter } from "./comment.js";
import { TestCasesRouter } from "./testCases.js";
import { auth } from "../../middleware/user_authorize/auth.js";
import { ObjectId } from "mongodb";

//! Debug Setup
const debugBug = debug("app:route:bug.js"); // Setup Debug for bug.js

//- App Setups
const router = express.Router();

//- Schema Objects
//~ New Bug Schema
const newBugSchema = Joi.object({
  title: Joi.string().trim().min(1).max(50).required(),
  description: Joi.string().trim().min(1).max(50).required(),
  stepsToReproduce: Joi.string().trim().min(1).max(50).required(),
});

//~ Update Bug Schema
const updateBugSchema = Joi.object({
  title: Joi.string().trim().min(1).max(50).optional(),
  description: Joi.string().trim().min(1).max(50).optional(),
  stepsToReproduce: Joi.string().trim().min(1).max(50).optional(),
});

//~ Classify Bug Type Schema
const classifyBugSchema = Joi.object({
  classification: Joi.string()
    .trim()
    .min(1)
    .max(50)
    .valid("unclassified", "approved", "unapproved", "duplicate")
    .required(),
});

//~ Assign User to Bug Schema
const assignBugSchema = Joi.object({
  userId: Joi.string().trim().min(1).max(50).required(),
});

//~ Search Query Schema
const searchClassSchema = Joi.object({
  classification: Joi.string().trim().valid("User Error", "Hardware", "Code", "Network").required(),
});

//- App Variables
//! Variables consist of routes
const routes = {};

//- Express Routes
//~ List Bugs
routes.list = { route: "/list", string: "(./api/bug/list)(GET)" };
router.get(routes.list.route, isLoggedIn(), hasPermission("canViewData"), async (req, res) => {
  const routeString = routes.list.string;
  debugBug(`Route Hit: ${routeString}`);

  //* Allowed Search Query
  let { keywords, classification, maxAge, minAge, closed, sortBy, sortByInvert, pageNumber, pageSize } =
    req.query;
  const match = {};
  let sort;

  //* Gets Today Date WITHOUT Time
  const today = new Date();
  today.setHours(0);
  today.setMinutes(0);
  today.setSeconds(0);
  today.setMilliseconds(0);

  //* Max & Min Days Setup
  const pastMaximumDaysOld = new Date(today);
  pastMaximumDaysOld.setDate(pastMaximumDaysOld.getDate() - maxAge);
  const pastMinimumDaysOld = new Date();
  pastMinimumDaysOld.setDate(pastMinimumDaysOld.getDate() - minAge);

  //* Page Size & Number Setup
  pageNumber = parseInt(pageNumber) || 1;
  pageSize = parseInt(pageSize) || 5;
  const skip = (pageNumber - 1) * pageSize;
  const limit = pageSize;

  //? Do the Database Calls / Checks
  try {
    //* is Search Valid Validates Search Queries
    let isSearchValid = true;
    //* If Keywords is in query
    if (keywords) {
      match.$text = { $search: keywords };
    }
    //* If Classification is in query
    if (classification) {
      console.log(classification);
      const validInput = validSearchQuery(searchClassSchema, "classification", classification)(req, res);
      if (validInput.valid) {
        match.classification = { $eq: classification };
      } else {
        isSearchValid = false;
        res.status(400).json({ route: routeString, error: validInput.error.details[0].message });
      }
    }
    //* If Max & or Min Age in Query
    if (maxAge && minAge) {
      match.createdOn = { $lte: pastMinimumDaysOld, $gte: pastMaximumDaysOld };
    } else if (minAge) {
      match.createdOn = { $lte: pastMinimumDaysOld };
    } else if (maxAge) {
      match.createdOn = { $gte: pastMaximumDaysOld };
    }
    //* if closed is specified
    if (closed) {
      if (closed == "true") {
        match.isClosed = { $eq: true };
      } else {
        match.isClosed = { $eq: false };
      }
    }
    //* Sort By Query
    if (sortBy) {
      sort = {};
      if (sortByInvert == "true") {
        // console.log(sortByInvert);
        sort[sortBy] = -1;
      } else {
        sort[sortBy] = 1;
      }
    }

    if (isSearchValid) {
      //* Get total count for pagination
      const countPipeline = [{ $match: match }, { $count: "total" }];
      const countResult = await dbBugs.bugs_list(countPipeline);
      const totalCount = countResult.length > 0 ? countResult[0].total : 0;
      const totalPages = Math.ceil(totalCount / pageSize);

      //* if sort by is specified Either include or don't include sortBy
      let pipeline;
      if (sort) {
        pipeline = [{ $match: match }, { $sort: sort }, { $skip: skip }, { $limit: limit }];
      } else {
        pipeline = [{ $match: match }, { $skip: skip }, { $limit: limit }];
      }
      //? Call the Bugs List DB call
      const result = await dbBugs.bugs_list(pipeline);
      if (result.length != 0) {
        res.status(200).json({ 
          route: routeString, 
          message: "Successfully Found Bugs", 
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
          route: routeString, 
          error: `No Bugs found!`,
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
    res.status(500).json({ route: routeString, error: "500 Error", error: err.stack });
  }
});

//~ Get Bug by Id
routes.byId = { route: "/:bugId", string: "(./api/bug/:bugId)(GET)" };
router.get(
  routes.byId.route,
  isLoggedIn(),
  hasPermission("canViewData"),
  validId(routes.byId.string, "bugId"),
  async (req, res) => {
    const routeString = routes.byId.string;
    debugBug(`Route Hit: ${routeString}`);

    //* stores bugId Param as id
    const id = req.params.bugId;

    try {
      const result = await dbBugs.bug_findId(id);
      if (result != null) {
        res.status(200).json({ route: routeString, message: "Successfully Found Bugs", result: result });
      } else {
        res.status(404).json({ route: routeString, error: `No Bugs found!`, bugId: id });
      }
    } catch (err) {
      res.status(500).json({ route: routeString, error: "500 Error", error: err });
    }
  }
);

//~ New Bug
routes.new = { route: "/new", string: "(./api/bug/new)(POST)" };
router.post(
  routes.new.route,
  isLoggedIn(),
  hasPermission("canCreateBug"),
  validBody(routes.new.string, newBugSchema),
  async (req, res) => {
    const routeString = routes.new.string;
    debugBug(`Route Hit: ${routeString}`);

    //* The New Bug from the Req Body
    const newBug = req.body;

    try {
      req.auth._id = new ObjectId(req.auth._id);
      newBug.createdBy = req.auth;
      newBug.classification = { classification: "unclassified", createdOn: new Date(), createdBy: req.auth };
      const results = await dbBugs.bug_new(newBug);

      res.status(200).json({
        route: routeString,
        message: "Added New Bug",
        result: results.result,
        bug: results.newBug,
      });
      newEdit("Bugs", "Insert", results.newBug._id, results.result, req.auth);
    } catch (err) {
      res.status(500).json({ route: routeString, error: "500 Error", error: err.stack });
    }
  }
);

//~ Update Bugs
routes.update = { route: "/:bugId", string: "(./api/bug/:bugId)(PUT)" };
router.put(
  routes.update.route,
  isLoggedIn(),
  hasPermission("canEditAnyBug"),
  validId(routes.update.string, "bugId"),
  validBody(routes.update.string, updateBugSchema),
  async (req, res) => {
    const routeString = routes.update.string;
    debugBug(`Route Hit: ${routeString}`);

    //* Req body and params
    const id = req.params.bugId;
    const bugUpdates = req.body;

    try {
      bugUpdates.lastUpdatedBy = req.auth;
      const results = await dbBugs.bug_update(id, bugUpdates);
      if (results.oldBug == null) {
        res.status(404).json({ route: routeString, error: `Bug Not found!`, bugId: id });
      } else {
        res.status(200).json({
          route: routeString,
          message: "Successfuly Updated Bug",
          result: results.result,
          newBug: results.newBug,
          oldBug: results.oldBug,
        });
        newEdit("Bugs", "Update", results.newBug._id, bugUpdates, req.auth);
      }
    } catch (err) {
      res.status(500).json({ route: routeString, error: "500 Error", error: err });
      // console.log(err)
    }
  }
);

//~ Classify Bug Type
routes.classify = { route: "/:bugId/classify", string: "(./api/bug/:bugId/classify)(PUT)" };
router.put(
  routes.classify.route,
  isLoggedIn(),
  hasPermission("canClassifyAnyBug"),
  validId(routes.classify.string, "bugId"),
  validBody(routes.classify.string, classifyBugSchema),
  async (req, res) => {
    const routeString = routes.classify.string;
    debugBug(`Route Hit: ${routeString}`);

    //* Req body and params
    const id = req.params.bugId;
    const reqBody = req.body;

    try {
      reqBody.classifiedBy = req.auth;
      reqBody.classifiedOn = new Date();
      const results = await dbBugs.bug_classify(id, reqBody);
      if (results.oldBug == null) {
        res.status(404).json({
          route: routeString,
          error: "No Bug Found",
          bugId: id,
        });
      } else {
        res.status(200).json({
          route: routeString,
          message: "Updated classification",
          classification: reqBody.classification,
          result: results.result,
          newBug: results.newBug,
          oldBug: results.oldBug,
        });
        newEdit("Bugs", "Classify", results.newBug._id, reqBody, req.auth);
      }
    } catch (err) {
      res.status(500).json({ route: routeString, error: "500 Error", error: err });
      // console.log(err);
    }
  }
);

//~ Assign User
routes.assign = { route: "/:bugId/assign", string: "(./api/bug/:bugId/assign)(PUT)" };
router.put(
  routes.assign.route,
  isLoggedIn(),
  hasPermission("canReassignAnyBug"),
  validId(routes.assign.string, "bugId"),
  validBody(routes.assign.string, assignBugSchema),
  validIdBody(routes.assign.string, "userId"),
  async (req, res) => {
    const routeString = routes.assign.string;
    debugBug(`Route Hit: ${routeString}`);

    //* Req body and params
    const id = req.params.bugId;
    const reqBody = req.body;

    try {
      reqBody.assignedBy = req.auth;
      const results = await dbBugs.bug_assignUser(id, reqBody);
      if (results.userResult == null) {
        res.status(404).json({
          route: routeString,
          error: "User Not Found Assign Failed",
          userId: id,
        });
      } else {
        if (results.bugResult == null) {
          res.status(404).json({
            route: routeString,
            error: "Bug Not Found Assign Failed",
            bugId: id,
          });
        } else {
          res.status(200).json({
            route: routeString,
            message: "Assigned User To Bug!",
            result: results.result,
            assignedUser: results.assignedObject,
            bug: results.bugResult,
          });
          console.log(results.result);
          newEdit("Bugs", "assign", results.bugResult._id, reqBody, req.auth);
        }
      }
    } catch (err) {
      res.status(500).json({ route: routeString, error: "500 Error", error: err.stack });
      console.log(err);
    }
  }
);

//~ Toggle Close
routes.toggle = { route: "/:bugId/close", string: "(./api/bug/:bugId/close)(PUT)" };
router.put(
  routes.toggle.route,
  isLoggedIn(),
  hasPermission("canCloseAnyBug"),
  validId(routes.toggle.string, "bugId"),
  async (req, res) => {
    const routeString = routes.toggle.string;
    debugBug(`Route Hit: ${routeString}`);

    //* Req body and params
    const id = req.params.bugId;

    try {
      const results = await dbBugs.bug_close(id, req.auth);
      if (results.bugResult == null) {
        res.status(404).json({
          route: routeString,
          error: "No Bug Found",
          bugId: id,
        });
      } else {
        res.status(200).json({
          route: routeString,
          message: `Bug Closed (Toggles): ${results.bugResult.isClosed}`,
          bugId: id,
          result: results.result,
          bugIsClosed: {
            _id: results.bugResult._id,
            isClosed: results.bugResult.isClosed,
            closedOn: results.bugResult.closedOn,
            closedBy: results.bugResult.closedBy,
          },
        });
        newEdit(
          "Bugs",
          "close",
          results.bugResult._id,
          {
            isClosed: results.bugResult.isClosed,
            closedOn: results.bugResult.closedOn,
            closedBy: results.bugResult.closedBy,
          },
          req.auth
        );
      }
    } catch (err) {
      res.status(500).json({ route: routeString, error: "500 Error", error: err });
      // console.log(err);
    }
  }
);
//! Self Routes
//~ Update my Bug
routes.updateMy = { route: "/:bugId/my", string: "(./api/bug/:bugId/my)(PUT)" };
router.put(
  routes.updateMy.route,
  isLoggedIn(),
  hasPermission("canEditMyBug"),
  validId(routes.updateMy.string, "bugId"),
  validBody(routes.updateMy.string, updateBugSchema),
  async (req, res) => {
    const routeString = routes.updateMy.string;
    debugBug(`Route Hit: ${routeString}`);

    //* Req body and params
    const id = req.params.bugId;
    const bugUpdates = req.body;

    try {
      if ((await dbBugs.is_bug_my(id, req.auth._id)) || (await dbBugs.is_bug_assigned_me(id, req.auth._id))) {
        bugUpdates.lastUpdatedBy = req.auth;
        const results = await dbBugs.bug_update(id, bugUpdates);
        if (results.oldBug == null) {
          res.status(404).json({ route: routeString, error: `Bug Not found!`, bugId: id });
        } else {
          res.status(200).json({
            route: routeString,
            message: "Successfuly Updated Bug",
            result: results.result,
            newBug: results.newBug,
            oldBug: results.oldBug,
          });
          newEdit("Bugs", "Update", results.newBug._id, bugUpdates, req.auth);
        }
      } else {
        res.status(403).json({ message: "Invalid Permissions to Edit Bug." });
      }
    } catch (err) {
      res.status(500).json({ route: routeString, error: "500 Error", error: err.stack });
      // console.log(err)
    }
  }
);

//~ Assign User if assigned to me
routes.assignMy = { route: "/:bugId/assign/my", string: "(./api/bug/:bugId/assign/my)(PUT)" };
router.put(
  routes.assignMy.route,
  isLoggedIn(),
  hasPermission("canReassignIfAssignedTo"),
  validId(routes.assignMy.string, "bugId"),
  validBody(routes.assignMy.string, assignBugSchema),
  validIdBody(routes.assignMy.string, "userId"),
  async (req, res) => {
    const routeString = routes.assignMy.string;
    debugBug(`Route Hit: ${routeString}`);

    //* Req body and params
    const id = req.params.bugId;
    const reqBody = req.body;

    try {
      if (await dbBugs.is_bug_assigned_me(id, req.auth._id)) {
        reqBody.assignedBy = req.auth;
        const results = await dbBugs.bug_assignUser(id, reqBody);
        if (results.userResult == null) {
          res.status(404).json({
            route: routeString,
            error: "User Not Found Assign Failed",
            userId: id,
          });
        } else {
          if (results.bugResult == null) {
            res.status(404).json({
              route: routeString,
              error: "Bug Not Found Assign Failed",
              bugId: id,
            });
          } else {
            res.status(200).json({
              route: routeString,
              message: "Assigned User To Bug!",
              result: results.result,
              assignedUser: results.assignedObject,
              bug: results.bugResult,
            });
            console.log(results.result);
            newEdit("Bugs", "assign", results.bugResult._id, reqBody, req.auth);
          }
        }
      } else {
        res.status(403).json({ message: "Invalid Permissions to Assign User to Bug." });
      }
    } catch (err) {
      res.status(500).json({ route: routeString, error: "500 Error", error: err.stack });
      console.log(err);
    }
  }
);

//- Sub Routers
router.use("/", CommentRouter);
router.use("/", TestCasesRouter);

//- Exports
export { router as BugRouter };
