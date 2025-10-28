//- Imports
import debug from "debug";
import * as dbModule from "../database.js";
import { ObjectId } from "mongodb";

//- DebugBugsDB - Setup
const debugBugsDB = debug("app:bugsDB");

//~ List All Bugs
//* Uses Pipeline to filter the results.
async function bugs_list(pipeline) {
  //? Waits to make sure App is connected to MongoDB
  const db = await dbModule.connect();
  //? Returns the Documents from MongoDB Collection filtered by Pipeline
  const result = await db.collection("Bugs").aggregate(pipeline).toArray();
  //* Returns Results Back to bug.js API
  return result;
}

//~ Find Bug by BugId:ObjectId()
async function bug_findId(bugId) {
  //? Waits to make sure App is connected to MongoDB
  const db = await dbModule.connect();
  //? Returns the Document from MongoDB Collection Containing the _id == BugId:ObjectId()
  const result = await db.collection("Bugs").findOne({ _id: new ObjectId(bugId) });
  //* Returns Result Back to bug.js API
  return result;
}

//~ Add New Bug to Collection
async function bug_new(newBug) {
  const results = {};
  //? Waits to make sure App is connected to MongoDB
  const db = await dbModule.connect();
  //? Adds newBug to Bugs Collection
  newBug._id = new ObjectId();
  newBug.createdOn = new Date();
  newBug.isClosed = false;
  results.result = await db.collection("Bugs").insertOne({
    ...newBug,
  });
  results.newBug = newBug;
  //* Returns Result back to bug.js API
  return results;
}

//~ Update Bug by BugId:ObjectId()
async function bug_update(id, updatedBug) {
  //? Makes Current Date & Time into a string
  const date = new Date();

  //? Waits to make sure App is connected to MongoDB
  const db = await dbModule.connect();

  //? Searches for the Bug by bugId:ObjectId() / Prepares Results Object
  const results = { oldBug: await db.collection("Bugs").findOne({ _id: new ObjectId(id) }) };

  //? Check if Bug is Found
  //* If Not Found Returns Back to bug.js API That the Bug Doesn't Exist
  if (results.oldBug == null) {
    return results;
  }

  //? Prepares the results.newBug Object
  results.newBug = {};
  //? Checks if Value is being Updated and apply the new OR old value accordingly
  //* if = Is being Updated || else = Not being Updated
  if (updatedBug.title) {
    results.newBug.title = updatedBug.title;
  } else {
    results.newBug.title = results.oldBug.title;
  }
  if (updatedBug.description) {
    results.newBug.description = updatedBug.description;
  } else {
    results.newBug.description = results.oldBug.description;
  }
  if (updatedBug.stepsToReproduce) {
    results.newBug.stepsToReproduce = updatedBug.stepsToReproduce;
  } else {
    results.newBug.stepsToReproduce = results.oldBug.stepsToReproduce;
  }

  //? Update the lastUpdated Value to the current date
  results.newBug.lastUpdated = date;

  //? Update the Bug in the MongoDB Collection Return results to 'results.result'
  results.result = await db.collection("Bugs").updateOne(
    { _id: new ObjectId(id) },
    {
      $set: {
        title: results.newBug.title,
        description: results.newBug.description,
        stepsToReproduce: results.newBug.stepsToReproduce,
        lastUpdated: results.newBug.lastUpdated,
      },
    }
  );
  //* Return the 'Results Object' back to 'bug.js API'
  return results;
}

//~ Classify The Type of Bug
async function bug_classify(id, body) {
  //? Waits to make sure App is connected to MongoDB
  const db = await dbModule.connect();

  //? Prepare Results Object
  const results = {};

  //? Makes Current Date & Time into a string
  const date = new Date();
  // const dateString = `${date.getMonth()}/${date.getDay()}/${date.getFullYear()}-${date.getHours()}:${date.getMinutes()}`;

  //? Searches for the Bug by bugId:ObjectId()
  results.oldBug = await db.collection("Bugs").findOne({ _id: new ObjectId(id) });

  //? Check if Bug is Found
  //* If Not Found Returns Back to bug.js API That the Bug Doesn't Exist
  if (results.oldBug == null) {
    return results;
  }
  const classifiedObject = {
    ...body,
  };
  //? Updates the Classify Value of the Bug Document
  results.result = await db
    .collection("Bugs")
    .updateOne({ _id: new ObjectId(id) }, { $set: { classification: classifiedObject, lastUpdated: date } });

  //? Sets 'results.newBug' to the Bug Document with the new Values
  results.newBug = await db.collection("Bugs").findOne({ _id: new ObjectId(id) });

  //* Return the 'Results Object' back to 'bug.js API'
  return results;
}

//~ Assign a user to a bug by BugId:ObjectId() and the UserId:ObjectId()
async function bug_assignUser(bugId, body) {
  //? Makes Current Date & Time into a string
  const date = new Date();
  // const dateString = `${date.getMonth()}/${date.getDay()}/${date.getFullYear()}-${date.getHours()}:${date.getMinutes()}`;

  //? Waits to make sure App is connected to MongoDB
  const db = await dbModule.connect();

  //? Prepare Results Object
  const results = {};

  //? Assigned Object is the Object that will be added to the Bugs Assigned User
  const assignedObject = {
    assignedTo: new ObjectId(body.userId),
    assignedOn: new Date(),
    assignedBy: body.assignedBy,
  };

  //? Check if User Exists
  results.userResult = await db.collection("Users").findOne({ _id: new ObjectId(body.userId) });
  //? Check if User is Found
  //* If Not Found Returns Back to bug.js API That the User Doesn't Exist
  if (results.userResult == null) {
    return results;
  }

  //? Sets 'fullName' Value of the assigned User Object
  assignedObject.fullName = results.userResult.fullName;
  //? Sets Assigned On Value of assigned User Object
  assignedObject.assignedOn = date;
  //? Adds The Assigned User Object to 'results.assignedObject'
  results.assignedObject = assignedObject;

  //? Search For Bug to check if exists
  results.bugResult = await db.collection("Bugs").findOne({ _id: new ObjectId(bugId) });

  //? Check if Bug is Found
  //* If Not Found Returns Back to bug.js API That the Bug Doesn't Exist
  if (results.bugResult == null) {
    return results;
  }

  //? Update The Assigned User Value of the Bug Document
  results.result = await db
    .collection("Bugs")
    .updateOne({ _id: new ObjectId(bugId) }, { $set: { assigned: assignedObject, lastUpdated: date } });
  //? Adds the Update Bug Document to 'results.bugResults'
  results.bugResult = await db.collection("Bugs").findOne({ _id: new ObjectId(bugId) });
  //* Returns results back to 'bug.js API'
  return results;
}

//~ Toggle if bug is closed by the BugId:ObjectId()
async function bug_close(id, auth) {
  //? Makes Current Date & Time into a string
  const date = new Date();
  // const dateString = `${date.getMonth()}/${date.getDay()}/${date.getFullYear()}-${date.getHours()}:${date.getMinutes()}`;

  //? Waits to make sure App is connected to MongoDB
  const db = await dbModule.connect();

  //? Prepare Results Object
  const results = {};

  //? Search for bug to check if it exists
  results.bugResult = await db.collection("Bugs").findOne({ _id: new ObjectId(id) });

  //? Check if Bug is Found
  //* If Not Found Returns Back to bug.js API That the Bug Doesn't Exist
  if (results.bugResult == null) {
    return results;
  }

  //? Check if bug is already Closed is so toggle to false || True if False
  if (!results.bugResult.isClosed) {
    //? if false Updates isClosed to true
    const result = await db
      .collection("Bugs")
      .updateOne(
        { _id: new ObjectId(id) },
        { $set: { isClosed: true, closedOn: date, closedBy: auth, lastUpdated: date } }
      );

    //? sets Result to 'results.result'
    results.result = result;
  } else {
    //? if true Updates isClosed to false
    const result = await db
      .collection("Bugs")
      .updateOne(
        { _id: new ObjectId(id) },
        { $set: { isClosed: false, closedOn: null, closedBy: null, lastUpdated: date } }
      );

    //? sets Result to 'results.result'
    results.result = result;
  }
  //? Adds the update Bug Document to the BugResults Value
  results.bugResult = await db.collection("Bugs").findOne({ _id: new ObjectId(id) });

  //* Returns Results Back to bug.js API
  return results;
}

async function is_bug_my(bugId, userId) {
  const db = await dbModule.connect();
  await dbModule.ping();
  const result = await db
    .collection("Bugs")
    .findOne({ _id: new ObjectId(bugId), "createdBy._id": new ObjectId(userId) });
  if (result == null) {
    return false;
  } else {
    return true;
  }
}

async function is_bug_assigned_me(bugId, userId) {
  const db = await dbModule.connect();
  await dbModule.ping();
  const result = await db
    .collection("Bugs")
    .findOne({ _id: new ObjectId(bugId), "assigned.assignedTo": new ObjectId(userId) });
  if (result == null) {
    return false;
  } else {
    return true;
  }
}

//- Exports
export {
  bugs_list,
  bug_findId,
  bug_new,
  bug_update,
  bug_classify,
  bug_assignUser,
  bug_close,
  is_bug_my,
  is_bug_assigned_me,
};
