import * as React from "react";
import { useState, useEffect, useRef } from "react";
import { io } from "socket.io-client";
import apiClient from "../../../config/axios";
import { IoChatbox } from "react-icons/io5";
import config from "../../../config/api";
function LiveChatComp({ loginStatus, loginUserName }) {
  const [socket, setSocket] = useState(null);
  const messagesBottom = useRef(null);
  const [messageLog, setMessageLog] = useState([{ sender: "Admin", message: "Hello User" }]);
  const [messageInput, setMessageInput] = useState("");
  const [hasPermission, setHasPermission] = useState(false);

  useEffect(() => {
    const newSocket = io(config.socketUrl, {
      reconnectionDelayMax: 10000,
      withCredentials: true,
      extraHeaders: {
        "live-chat-allowed": "abcd",
        "Access-Control-Allow-Origin": "abcde"
      },
    });

    // Add connection event listeners for debugging
    newSocket.on("connect", () => {
      console.log("Socket.IO connected successfully!");
    });

    newSocket.on("disconnect", () => {
      console.log("Socket.IO disconnected");
    });

    newSocket.on("connect_error", (error) => {
      console.error("Socket.IO connection error:", error);
    });

    setSocket(newSocket);

    // Cleanup on unmount
    return () => {
      newSocket.close();
    };
  }, []);

  useEffect(() => {
    if (socket != null) {
      if (loginStatus == true && loginUserName != "") {
        socket.emit("set-name", loginUserName);
      } else {
        socket.emit("set-name", "Anonymous");
      }
      console.log("Socket Listeners");
      // socket.emit("set");
      socket.on("chat-message", (msg) => {
        console.log("Message: " + msg);
        setMessageLog([...messageLog].concat([msg]));
      });
    }
  }, [messageLog, socket, loginStatus, loginUserName]);

  useEffect(() => {
    if (loginStatus == true) {
      apiClient
        .post("/api/user/hasPermission", { permission: "liveChatAdmin" })
        .then((req) => {
          let hasPerm = false;
          // console.log(`LoggedIn: ${req.data.loggedIn}`);
          hasPerm = req.data.hasPermission;
          console.log(`Has Permission: ${hasPerm}`);
          setHasPermission(hasPerm);
        })
        .catch((err) => {
          setHasPermission(false);
          console.log(`Has Permission Check ERROR:`);
          console.log(err);
        });
    } else {
      setHasPermission(false);
      console.log(`Has Permission: False`);
    }
  }, [loginStatus]);

  function sendMessage() {
    if (socket != null) {
      socket.emit("chat-message", { message: messageInput });
      console.log("Message Sent!");
      setMessageLog([...messageLog].concat([{ sender: "You", message: messageInput }]));
    }
  }
  // Auto Scroll Bottom
  useEffect(() => {
    messagesBottom.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messageLog.length]);

  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <button
        className={"live-chat-btn " + (isOpen == true ? "hidden" : "")}
        onClick={() => setIsOpen(!isOpen)}
      >
        <IoChatbox />
      </button>
      <div className={"live-chat-box " + (isOpen == false ? "hidden" : "")}>
        <div className="live-chat-box-header d-flex">
          <button className="btn text-white" onClick={() => setIsOpen(!isOpen)}>
            X {hasPermission == true && "Admin"}
            {hasPermission == false && "User"}
          </button>
        </div>
        <div className="live-chat-box-body">
          <div className="live-chat-box-section-messages">
            <ul className="list-group list-group-flush">
              {messageLog.map((message, index) => (
                <li key={index} className="list-group-item live-chat-box-message">
                  <strong>{message.sender}</strong>: {message.message}
                </li>
              ))}
              <div ref={messagesBottom}></div>
            </ul>
          </div>
          <div className="live-chat-box-section-inputs">
            <input
              className="live-chat-box-input form-control"
              type="text"
              name="messageInput"
              id="messageInput"
              value={messageInput}
              onChange={(evt) => setMessageInput(evt.target.value)}
            />
            <button className="live-chat-box-btn btn btn-primary p-0" onClick={() => sendMessage()}>
              Send
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

export default LiveChatComp;
