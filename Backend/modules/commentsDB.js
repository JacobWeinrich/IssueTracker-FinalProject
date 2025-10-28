//* ~Imports~
import debug from "debug";
import * as dbModule from "../database.js";
import { ObjectId } from "mongodb";
import bcrypt from "bcrypt";

//* ~Import Variables/Setups~
const debugBugsDB = debug("app:CommentDB"); // Setup Debug for user.js

//* ~Functions~
//* Find All Comments contained inside a bug
//? bugId : STRING - *Valid ObjectId
async function comments_list(bugId) {
  const db = await dbModule.connect();
  const results = {};
  results.bug = await db.collection("Bugs").findOne({ _id: new ObjectId(bugId) });
  if (results.bug == null) {
    return results;
  }
  results.comments = results.bug.comments;
  return results;
}
//* Find Comment By bugId & the commentId
//? bugId : STRING - *Valid ObjectId
//? commentId : STRING - *Valid ObjectId
async function comment_find(bugId, commentId) {
  const db = await dbModule.connect();
  const results = {};
  results.bug = await db.collection("Bugs").findOne({ _id: new ObjectId(bugId) });
  if (results.bug == null) {
    return results;
  }
  //debugBugsDB(results.bug.comments);
  results.comments = await db.collection("Bugs").findOne(
    { _id: new ObjectId(bugId) },
    {
      projection: {
        _id: 0,
        comments: { $elemMatch: { commentId: new ObjectId(commentId) } },
      },
    }
  );
  //debugBugsDB(results.comments);
  return results;
}

async function comment_new(bugId, body) {
  const date = new Date();
  const db = await dbModule.connect();
  const results = {};
  results.bug = await db.collection("Bugs").findOne({ _id: new ObjectId(bugId) });
  if (results.bug == null) {
    return results;
  }
  results.user = body.user;
  if (results.user == null) {
    return results;
  }
  const newBug = {
    commentId: new ObjectId(),
    user: {
      _id: results.user._id,
      fullName: results.user.fullName,
      role: results.user.role,
      email: results.user.email,
    },
    message: body.message,
    createdOn: date,
  };
  results.comment = newBug;
  results.result = await db
    .collection("Bugs")
    .updateOne({ _id: new ObjectId(bugId) }, { $push: { comments: newBug } });
  await db
    .collection("Bugs")
    .updateOne({ _id: new ObjectId(bugId) }, { $set: { lastUpdated: date } });
  return results;
}

//* ~EXPORTS~
export { comments_list, comment_find, comment_new };
