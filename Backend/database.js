//- Imports
//? Debug Imports
import debug from "debug";
//? Mongo Imports
import { MongoClient, ObjectId } from "mongodb";

//! Debug Setup
const debugDB = debug("app:database.js");

//- App Settings Setup
//? Database Variables
let _db = null;
const db_url = process.env.DB_URL;
// const db_url = "mongodb+srv://JWeinrich:Dexter321@issuetracker.r7guryb.mongodb.net/?retryWrites=true&w=majority";

const db_name = process.env.DB_NAME;

//- Database Functions
//~ Connect
async function connect() {
  if (!_db) {
    const connectionString = db_url;
    const dbName = db_name;
    const client = await MongoClient.connect(connectionString);
    _db = client.db(dbName);
  }
  return _db;
}

//~ Ping MongoDB
async function ping() {
  const db = await connect();
  await db.command({ ping: 1 });
  debugDB(`Pinged your deployment. Connect to MongoDB successfully!`);
}

//~ New Object ID
const newId = (str) => new ObjectId(str);

//- On Start (Connect/Ping)
// ping();

//- Exports
export { ping, connect, newId };
