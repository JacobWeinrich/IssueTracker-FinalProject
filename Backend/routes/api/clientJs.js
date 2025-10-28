/* ~Imports~ */
import express from "express";
import debug from "debug";
import path from "path";
import { fileURLToPath } from "url";

/* ~Import Variables/Setups~ */
const router = express.Router(); // Setup Express Router
const debugClientJs = debug("app:clientJsRouter"); // Setup Debug for user.js
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/* ~Routes~ */
/* Route GET (/List) */
router.get("/registerUser.js", async (req, res) => {
  const jsFile = path.join(__dirname, `../../public/clientJs/registerUser.js`);
  res.status(200).sendFile(jsFile);
  debugClientJs(`Sent: registerUser.js`);
});

/* ~EXPORTS~ */
export { router as clientJs };
