/* ~Imports~ */
import debug from "debug";
import * as dbModule from "../database.js";
import { ObjectId } from "mongodb";
import bcrypt from "bcrypt";

/* ~Import Variables/Setups~ */
const debugBugsDB = debug("app:testCasesDB.js"); // Setup Debug for user.js

//Functions
async function testCases_list(bugId) {
  const db = await dbModule.connect();
  const results = {};
  results.bug = await db.collection("Bugs").findOne({ _id: new ObjectId(bugId) });
  if (results.bug == null) {
    return results;
  }
  results.testCases = results.bug.testCases;
  return results;
}

async function testCases_find(bugId, testCasesId) {
  const db = await dbModule.connect();
  const results = {};
  results.bug = await db.collection("Bugs").findOne({ _id: new ObjectId(bugId) });
  if (results.bug == null) {
    return results;
  }
  //   debugBugsDB(results.bug.comments);
  results.testCase = await db.collection("Bugs").findOne(
    { _id: new ObjectId(bugId) },
    {
      projection: {
        _id: 0,
        testCases: { $elemMatch: { testCaseId: new ObjectId(testCasesId) } },
      },
    }
  );
  console.log(results.testCase);
  //   debugBugsDB(results.comments);
  return results;
}

async function testCases_new(bugId, body, auth) {
  const date = new Date();
  const db = await dbModule.connect();
  const results = {};
  results.bug = await db.collection("Bugs").findOne({ _id: new ObjectId(bugId) });
  if (results.bug == null) {
    return results;
  }

  let passedValue;
  if (body.passed.toLowerCase() == "true") {
    passedValue = true;
  } else {
    passedValue = false;
  }

  const newTestCase = {
    testCaseId: new ObjectId(),
    createdBy: auth,
    passed: passedValue,
    version: body.version,
    createdOn: date,
  };
  results.testCase = newTestCase;
  results.result = await db
    .collection("Bugs")
    .updateOne({ _id: new ObjectId(bugId) }, { $push: { testCases: newTestCase } });
  await db
    .collection("Bugs")
    .updateOne({ _id: new ObjectId(bugId) }, { $set: { lastUpdated: date } });
  return results;
}

async function testCases_update(bugId, testCaseId, body) {
  const date = new Date();
  const db = await dbModule.connect();
  const results = {};

  results.bug = await db.collection("Bugs").findOne({ _id: new ObjectId(bugId) });
  if (results.bug == null) {
    return results;
  }
  results.testCase = await db.collection("Bugs").findOne(
    { _id: new ObjectId(bugId) },
    {
      projection: {
        _id: 0,
        testCases: { $elemMatch: { testCaseId: new ObjectId(testCaseId) } },
      },
    }
  );
  if (results.testCase == null) {
    return results;
  }
  let passedValue;
  if (body.passed.toLowerCase() == "true") {
    passedValue = true;
  } else {
    passedValue = false;
  }
  results.result = await db.collection("Bugs").updateOne(
    {
      _id: new ObjectId(bugId),
      "testCases.testCaseId": new ObjectId(testCaseId),
    },
    {
      $set: {
        "testCases.$.passed": passedValue,
        "testCases.$.version": body.version,
        lastUpdated: date,
      },
    }
  );

  return results;
}

async function testCases_delete(bugId, testCaseId) {
  const db = await dbModule.connect();
  const results = {};

  results.bug = await db.collection("Bugs").findOne({ _id: new ObjectId(bugId) });
  if (results.bug == null) {
    return results;
  }
  results.testCase = await db
    .collection("Bugs")
    .findOne({ _id: new ObjectId(bugId), "testCases.testCaseId": new ObjectId(testCaseId) });
  if (results.testCase == null) {
    results.testCase == null;
    return results;
  }
  results.result = await db.collection("Bugs").updateOne(
    {
      _id: new ObjectId(bugId),
      "testCases.testCaseId": new ObjectId(testCaseId),
    },
    { $pull: { testCases: { testCaseId: new ObjectId(testCaseId) } } }
  );

  return results;
}

/* ~EXPORTS~ */
export { testCases_list, testCases_find, testCases_new, testCases_update, testCases_delete };
