//- Imports
import debug from "debug";
import * as dbModule from "../database.js";
import { ObjectId } from "mongodb";

//- DebugBugsDB - Setup
const debugEditsDB = debug("app:editsDB");

//~ Edit Tracking
async function newEdit(collection, operation, target, update, auth) {
  const db = await dbModule.connect();
  const result = db.collection("Edits").insertOne({
    timeStamp: new Date(),
    collection: collection,
    operation: operation,
    target: target,
    update: update,
    auth: auth,
  });
  return result;
}

export { newEdit };
