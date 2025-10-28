/* ~Imports~ */
import express from "express";
import debug from "debug";
import * as testCasesDB from "../../modules/testCasesDB.js";
import Joi from "joi";
import { validBody } from "../../middleware/validBody.js";
import { validId } from "../../middleware/validId.js";
import { validIdBody } from "../../middleware/validIdBody.js";
import { newEdit } from "../../modules/editsDB.js";
import { isLoggedIn } from "../../middleware/user_authorize/isLoggedIn.js";
import { hasPermission } from "../../middleware/user_authorize/hasPermissions.js";
/* ~Import Variables/Setups~ */
const router = express.Router(); // Setup Express Router
const debugComment = debug("app:BugCommentRouter"); // Setup Debug for user.js

/* ~App Variables~ */
const newTestCase = Joi.object({
  passed: Joi.string().trim().valid("true", "false", "True", "False").required(),
  version: Joi.string().trim().min(1).max(50).required(),
});

const updatedTestCase = Joi.object({
  passed: Joi.string().trim().valid("true", "false", "True", "False").required(),
  version: Joi.string().trim().min(1).max(50).required(),
});

/* Routes */
// List All Comments
router.get(
  "/:bugId/testcases/list",
  isLoggedIn(),
  hasPermission("canViewData"),
  validId("(./api/bug/:bugId/testcases/list)(GET)", "bugId"),
  async (req, res) => {
    //Info thats on all routes
    const routeString = "(./api/bug/:bugId/testcases/list)(GET)";
    debugComment(`Route Hit: ${routeString}`);

    try {
      const results = await testCasesDB.testCases_list(req.params.bugId);

      if (results.bug == null) {
        res.status(404).json({ route: routeString, error: "Bug Not Found", bugId: req.params.bugId });
      } else if (results.testCases == null) {
        res.status(404).json({
          route: routeString,
          error: "No TestCases Found On Bug",
          bugId: req.params.bugId,
        });
      } else {
        res.status(200).json({
          route: routeString,
          message: "Succesfuly Found TestCases on Bug",
          bugId: req.params.bugId,
          testCases: results.testCases,
        });
      }
    } catch (err) {
      res.status(500).json({ route: routeString, error: "500 Error", error: err });
    }
  }
);

//Find testCases by Comment Id
router.get(
  "/:bugId/testcases/:testCaseId",
  isLoggedIn(),
  hasPermission("canViewData"),
  validId("(./api/bug/:bugId/testcases/:testCaseId)(GET)", "bugId"),
  validId("(./api/bug/:bugId/testcases/:testCaseId)(GET)", "testCaseId"),
  async (req, res) => {
    //Info thats on all routes
    const routeString = "(./api/bug/:bugId/testcases/:testCaseId)(GET)";
    debugComment(`Route Hit: ${routeString}`);

    try {
      const results = await testCasesDB.testCases_find(req.params.bugId, req.params.testCaseId);

      if (results.bug == null) {
        res.status(404).json({ route: routeString, error: "Bug Not Found", bugId: req.params.bugId });
      } else if (results.testCase == null) {
        // debugComment(results.comments);
        res.status(404).json({
          route: routeString,
          error: "testCase Not Found On Bug",
          bugId: req.params.bugId,
          testCaseId: req.params.testCaseId,
        });
      } else {
        res.status(200).json({
          route: routeString,
          message: "Succesfuly Found testCase on Bug",
          bugId: req.params.bugId,
          testCaseId: req.params.testCaseId,
          testCase: results.testCase,
        });
      }
    } catch (err) {
      res.status(500).json({ route: routeString, error: "500 Error", error: err });
      console.log(err);
    }
  }
);

router.post(
  "/:bugId/testcases/new",
  isLoggedIn(),
  hasPermission("canAddTestCase"),
  validId("(./api/bug/:bugId/testcases/new)(post)", "bugId"),
  validBody("(./api/bug/:bugId/testcases/new)(post)", newTestCase),
  validIdBody("(./api/bug/:bugId/testcases/new)(post)", "userId"),
  async (req, res) => {
    //Info thats on all routes
    const routeString = "(./api/bug/:bugId/testcases/new)(post)";
    debugComment(`Route Hit: ${routeString}`);
    const bugId = req.params.bugId;
    const body = req.body;
    try {
      const results = await testCasesDB.testCases_new(bugId, body, req.auth);
      if (results.bug == null) {
        res.status(404).json({
          route: routeString,
          error: "Bug Not Found - TestCase Not Added",
          bugId: bugId,
        });
      } else {
        res.status(200).json({
          route: routeString,
          message: "Succesfuly Added TestCase on Bug",
          bugId: req.params.bugId,
          result: results.result,
          testCase: results.testCase,
        });
        newEdit(
          "TestCases/Comments",
          "Insert",
          { bugId: bugId, testCaseId: results.testCase.testCaseId },
          results.testCase,
          req.auth
        );
      }
    } catch (err) {
      res.status(500).json({ route: routeString, error: "500 Error", error: err });
      console.log(err);
    }
  }
);

router.put(
  "/:bugId/testcases/:testId",
  hasPermission("canEditTestCase"),
  validId("(./api/bug/:bugId/testcases/:testId)(Put)", "bugId"),
  validId("(./api/bug/:bugId/testcases/:testId)(Put)", "testId"),
  validBody("(./api/bug/:bugId/testcases/:testId)(Put)", updatedTestCase),
  async (req, res) => {
    //Info thats on all routes
    const routeString = "(./api/bug/:bugId/testcases/:testId)(Put)";
    debugComment(`Route Hit: ${routeString}`);
    const bugId = req.params.bugId;
    const testId = req.params.testId;
    const body = req.body;
    try {
      const results = await testCasesDB.testCases_update(bugId, testId, body);

      if (results.bug == null) {
        res.status(404).json({ route: routeString, error: "Bug Not Found", bugId: bugId });
      } else if (results.testCase == null) {
        res.status(404).json({
          route: routeString,
          error: "Testcase Not Found",
          bugId: bugId,
          testCaseId: testId,
        });
      } else {
        // console.log(results.result);
        res.status(200).json({
          route: routeString,
          message: "TestCase Update Succesfuly",
          results: results.result,
        });
        newEdit("TestCases/Comments", "Update", { bugId: bugId, testCaseId: testId }, body, req.auth);
      }
    } catch (err) {
      res.status(500).json({ route: routeString, error: err });
      // console.log(err);
    }
  }
);

router.delete(
  "/:bugId/testcases/:testId",
  isLoggedIn(),
  hasPermission("canDeleteTestCase"),
  validId("(./api/bug/:bugId/testcases/:testId)(delete)", "bugId"),
  validId("(./api/bug/:bugId/testcases/:testId)(delete)", "testId"),
  async (req, res) => {
    //Info thats on all routes
    const routeString = "(./api/bug/:bugId/testcases/:testId)(delete)";
    debugComment(`Route Hit: ${routeString}`);
    const bugId = req.params.bugId;
    const testId = req.params.testId;
    try {
      const results = await testCasesDB.testCases_delete(bugId, testId);

      if (results.bug == null) {
        res.status(404).json({ route: routeString, error: "Bug Not Found", bugId: bugId });
      } else if (results.testCase == null) {
        res.status(404).json({
          route: routeString,
          error: "Testcase Not Found",
          bugId: bugId,
          testCaseId: testId,
        });
      } else {
        // console.log(results.result);
        res.status(200).json({
          route: routeString,
          message: "TestCase Deleted Succesfuly",
          results: results.result,
        });
        newEdit(
          "TestCases/Comments",
          "Delete",
          { bugId: bugId, testCaseId: testId },
          { bugId: bugId },
          req.auth
        );
      }
    } catch (err) {
      res.status(500).json({ route: routeString, error: err });
      console.log(err);
    }
  }
);

/* ~EXPORTS~ */
export { router as TestCasesRouter };
