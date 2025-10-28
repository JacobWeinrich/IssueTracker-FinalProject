//- Imports
//! DEV IMPORTS
// import * as liveReload from "livereload";
// import connectLivereload from "connect-livereload";
//? Debug Importss
import debug from "debug";
//? Server Setup Imports
import * as dotenv from "dotenv";
import cookieParser from "cookie-parser";
import { auth } from "./middleware/user_authorize/auth.js";
import { Server } from "socket.io";
import { createServer } from "node:http";

//? Find Files Setup (minimal - only for __dirname)
import path from "path";
import { fileURLToPath } from "url";
//? Express Setup
import cors from "cors";
import express from "express";
//~ Express (Routers)
import { UserRouter } from "./routes/api/user.js";
import { BugRouter } from "./routes/api/bug.js";
import { CommentRouter } from "./routes/api/comment.js";
import { TestCasesRouter } from "./routes/api/testCases.js";

//! Debug Setup
const debugMain = debug("app:server.js");

//- App Settings Setup
//? .env Setup
dotenv.config();
//? File Finding Setup
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

//- Server Setups
const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: ["http://localhost:5173", "https://issuetracker-demo.jakeweinrich.com"],
    methods: ["GET", "POST"],
    allowedHeaders: ["live-chat-allowed", "Access-Control-Allow-Origin"],
    credentials: true,
  },
});
const connectedSockets = [];
//- Express Setup
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cors({ 
  origin: ["http://localhost:5173", "http://localhost:3005", "https://issuetracker-demo.jakeweinrich.com"], 
  credentials: true 
}));
//? Authorization Express Setup
app.use(cookieParser());
app.use(auth());

//- App Variables
//! Variables consist of routes
const routes = {}; //? Routes add at the Router Line

//- Live Chat SocketIO Setup

//! Dev Mode
// app.use(connectLivereload());
// const LiveReloadServer = liveReload.createServer({ delay: 1800 });
// LiveReloadServer.watch(path.join(__dirname, "react-app/dist/index.html"));

//- Express Routes
// Frontend routes removed - server now only serves API endpoints

//~ Router: User
app.use("/api/user", UserRouter);

//~ Router: Bug
app.use("/api/bug", BugRouter);

//~ Router: Comment
app.use("/api/comment", CommentRouter);

//~ Router: Test Cases
app.use("/api/testCases", TestCasesRouter);

//- Server Start & Error Handling
//~ No Valid Routes
app.use((req, res) => {
  debugMain(`Sorry couldn't find ${req.originalUrl}`);
  res.status(404).json({ error: `Sorry couldn't find ${req.originalUrl}` });
});

//- SocketIo Listeners
io.on("connection", (socket) => {
  debugMain("Socket.IO connection received from:", socket.handshake.address);
  console.log("Socket.IO connection received from:", socket.handshake.address);
  console.log("Socket.IO connection headers:", socket.handshake.headers);
  connectedSockets.push({ id: socket.id, name: null });

  socket.on("disconnect", () => {
    debugMain("Socket Disconnect");
    const foundSocketIndex = connectedSockets.findIndex((current) => current.id == socket.id);
    connectedSockets.splice(foundSocketIndex, 1);
  });

  socket.on("set-name", (msg) => {
    const foundSocketIndex = connectedSockets.findIndex((current) => current.id == socket.id);
    connectedSockets[foundSocketIndex].name = msg;
    console.log(connectedSockets[foundSocketIndex]);
  });

  socket.on("chat-message", (msg) => {
    const foundSocketIndex = connectedSockets.findIndex((current) => current.id == socket.id);
    debugMain({ sender: connectedSockets[foundSocketIndex].name, ...msg });
    socket.broadcast.emit("chat-message", { sender: connectedSockets[foundSocketIndex].name, ...msg });
    // socket.broadcast.emit("chat-message", { sender: "Admin", message: "We Got your message!" });
  });
});

//~ Server Start

const port = process.env.PORT || 5001;
httpServer.listen(port, () => {
  debugMain(`Listening on port: ${port} at http://localhost:${port}`);
});
