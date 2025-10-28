/* ~Imports~ */
import express from "express";
import debug from "debug";
import * as commentsDB from "../../modules/commentsDB.js";
import Joi from "joi";
import { validBody } from "../../middleware/validBody.js";
import { validId } from "../../middleware/validId.js";
import { validIdBody } from "../../middleware/validIdBody.js";
import { isLoggedIn } from "../../middleware/user_authorize/isLoggedIn.js";
import { newEdit } from "../../modules/editsDB.js";
import { hasPermission } from "../../middleware/user_authorize/hasPermissions.js";
/* ~Import Variables/Setups~ */
const router = express.Router(); // Setup Express Router
const debugComment = debug("app:BugCommentRouter"); // Setup Debug for user.js

/* ~App Variables~ */
const newComment = Joi.object({
  // userId: Joi.string().trim().min(1).max(50).required(),
  message: Joi.string().trim().min(1).max(50).required(),
});

/* Routes */
// List All Comments
router.get(
  "/:bugId/comments/list",
  isLoggedIn(),
  hasPermission("canViewData"),
  validId("(./api/bug/:bugId/comments/list)(GET)", "bugId"),
  async (req, res) => {
    //Info thats on all routes
    const routeString = "(./api/bug/:bugId/comments/list)(GET)";
    debugComment(`Route Hit: ${routeString}`);

    try {
      const results = await commentsDB.comments_list(req.params.bugId);

      if (results.bug == null) {
        res.status(404).json({ route: routeString, error: "Bug Not Found", bugId: req.params.bugId });
      } else if (results.comments == null) {
        res.status(404).json({
          route: routeString,
          error: "No Comments Found On Bug",
          bugId: req.params.bugId,
        });
      } else {
        res.status(200).json({
          route: routeString,
          message: "Succesfuly Found Comments on Bug",
          bugId: req.params.bugId,
          comments: results.comments,
        });
      }
    } catch (err) {
      res.status(500).json({ route: routeString, error: "500 Error", error: err });
    }
  }
);

//Find Comment by Comment Id
router.get(
  "/:bugId/comments/:commentId",
  isLoggedIn(),
  hasPermission("canViewData"),
  validId("(./api/bug/:bugId/comments/:commentId)(GET)", "bugId"),
  validId("(./api/bug/:bugId/comments/:commentId)(GET)", "commentId"),
  async (req, res) => {
    //Info thats on all routes
    const routeString = "(./api/bug/:bugId/comments/:commentId)(GET)";
    debugComment(`Route Hit: ${routeString}`);

    try {
      const results = await commentsDB.comment_find(req.params.bugId, req.params.commentId);

      if (results.bug == null) {
        res.status(404).json({ route: routeString, error: "Bug Not Found", bugId: req.params.bugId });
      } else if (results.comments == null) {
        // debugComment(results.comments);
        res.status(404).json({
          route: routeString,
          error: "Comment Not Found On Bug",
          bugId: req.params.bugId,
          commentId: req.params.commentId,
        });
      } else {
        res.status(200).json({
          route: routeString,
          message: "Succesfuly Found Comment on Bug",
          bugId: req.params.bugId,
          commentId: req.params.commentId,
          comment: results.comments.comments,
        });
      }
    } catch (err) {
      res.status(500).json({ route: routeString, error: "500 Error", error: err });
      //   console.log(err);
    }
  }
);

//Find Comment by Comment Id
router.post(
  "/:bugId/comments/new",
  isLoggedIn(),
  hasPermission("canAddComments"),
  validId("(./api/bug/:bugId/comments/new)(post)", "bugId"),
  validBody("(./api/bug/:bugId/comments/new)(post)", newComment),
  validIdBody("(./api/bug/:bugId/comments/new)(post)", "userId"),
  async (req, res) => {
    //Info thats on all routes
    const routeString = "(./api/bug/:bugId/comments/new)(post)";
    debugComment(`Route Hit: ${routeString}`);
    const bugId = req.params.bugId;
    const body = req.body;
    try {
      body.user = req.auth;
      const results = await commentsDB.comment_new(bugId, body);
      if (results.bug == null) {
        res.status(404).json({
          route: routeString,
          error: "Bug Not Found - Comment Not Added",
          bugId: bugId,
        });
      } else if (results.user == null) {
        res.status(404).json({
          route: routeString,
          error: "User Not Found - Comment Not Added",
          userId: body.userId,
        });
      } else {
        res.status(200).json({
          route: routeString,
          message: "Succesfuly Added Comment on Bug",
          bugId: req.params.bugId,
          result: results.result,
          comment: results.comment,
        });

        newEdit(
          "Bugs/Comments",
          "Insert",
          { bugId: bugId, commentId: results.comment.commentId },
          results.comment,
          req.auth
        );
      }
    } catch (err) {
      res.status(500).json({ route: routeString, error: "500 Error", error: err.stack });
      //   console.log(err);
    }
  }
);
/* ~EXPORTS~ */
export { router as CommentRouter };
