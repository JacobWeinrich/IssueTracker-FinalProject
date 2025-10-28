import * as database from "../../database.js";

async function getPermissions(userRoles) {
  try {
    const db = await database.connect();
    const roleDB = await db.collection("Roles").find().toArray();
    let permissions = null;

    roleDB.forEach((element) => {
      userRoles.forEach((userRole) => {
        if (element.name.toLowerCase() == userRole.toLowerCase()) {
          if (permissions == null) {
            permissions = { ...element.permissions };
          } else {
            const keys = Object.keys(element.permissions);
            keys.forEach((perm) => {
              if (element.permissions[perm] == true) {
                permissions[perm] = element.permissions[perm];
              }
            });
          }
        }
      });
    });

    return permissions;
  } catch (error) {}
}
export { getPermissions };
