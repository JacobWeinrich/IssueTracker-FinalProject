/* ~Imports~ */
import debug from "debug";
import * as dbModule from "../database.js";
import { ObjectId } from "mongodb";
import { bcryptPassword } from "../middleware/password_bcrypt/bcryptPassword.js";

/* ~Import Variables/Setups~ */
const debugUsersDB = debug("app:userDB");

//- Routes : ADMIN
//~ List Users
async function users_list(pipeline) {
  const db = await dbModule.connect();
  const result = await db.collection("Users").aggregate(pipeline).toArray();
  result.forEach((element) => {
    element.password = "~HIDDEN FOR SECURITY~";
  });
  return result;
}
//~ Find by ID
async function user_findId(id) {
  const db = await dbModule.connect();
  const result = await db.collection("Users").findOne({ _id: new ObjectId(id) });

  result.password = "~HIDDEN FOR SECURITY~";

  return result;
}

//~ Register Methods: Already Exists?
async function user_emailExists(userEmail) {
  const db = await dbModule.connect();
  const result = await db.collection("Users").findOne({ email: userEmail });
  return result;
}
//~ Register Methods: Add User
async function user_add(userObject) {
  const db = await dbModule.connect();
  const result = await db.collection("Users").insertOne(userObject);
  return result;
}

//~ Login Request
async function user_login(userEmail) {
  const db = await dbModule.connect();
  const result = await db.collection("Users").findOne({ email: userEmail });
  return result;
}

//~ Update
async function userUpdate(userId, userObject) {
  const db = await dbModule.connect();
  const currentDate = new Date();
  const results = {};

  const userObjectKeys = Object.keys(userObject); //? Gets All keys from the req object

  results.oldUser = await db.collection("Users").findOne({ _id: new ObjectId(userId) });
  if (results.oldUser == null) {
    return results; //? if no user found
  }

  results.newUser = { ...results.oldUser };
  results.newUser.lastUpdated = currentDate;

  for (let index = 0; index < userObjectKeys.length; index++) {
    results.newUser[userObjectKeys[index]] = userObject[userObjectKeys[index]];
  }
  if (userObject.password) {
    results.newUser.password = await bcryptPassword(userObject.password);
  }
  results.result = await db.collection("Users").updateOne(
    { _id: new ObjectId(userId) },
    {
      $set: {
        ...results.newUser,
      },
    }
  );
  results.newUser.password = "~HIDDEN FOR SECURITY~";
  return results;
}

//~ Delete
async function user_delete(id) {
  const db = await dbModule.connect();
  const results = { user: await db.collection("Users").findOne({ _id: new ObjectId(id) }) };
  if (results.user == null) {
    return results;
  } else {
    results.result = await db.collection("Users").deleteOne({ _id: new ObjectId(id) });
    return results;
  }
}

/* ~EXPORTS~ */
export {
  users_list,
  user_findId,
  user_emailExists,
  user_add,
  user_login,
  userUpdate,
  user_delete,
};
