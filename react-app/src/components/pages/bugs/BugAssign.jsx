/* eslint-disable react/prop-types */
import { useNavigate, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import axios from "axios";
import BugAssignUserItem from "./BugAssignUserItem";
import BugListItem from "./BugListItem";

function BugAssign({ loginStatus, showToast }) {
  const navigate = useNavigate();
  const { bugId } = useParams();
  const [canAssignUser, setCanAssignUser] = useState(null);
  const [validBugId, setValidBugId] = useState(null);

  const [userIdInput, setUserIdInput] = useState("");
  const [userNameInput, setUserNameInput] = useState("");
  const [foundUsers, setFoundUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [currentBug, setCurrentBug] = useState(null);
  useEffect(() => {
    if (loginStatus == false) {
      navigate("/page/login");
      showToast.warning("Must Be LoggedIn!");
    } else {
      axios
        .post("/api/user/hasPermission", { permission: "canReassignAnyBug" })
        .then((req) => {
          let hasPerm = false;
          // console.log(`LoggedIn: ${req.data.loggedIn}`);
          hasPerm = req.data.hasPermission;
          console.log(hasPerm);
          setCanAssignUser(hasPerm);
          if (hasPerm == false) {
            navigate("/");
            showToast.warning("Invalid Permissions To Assign User!");
          }
        })
        .catch((err) => {
          console.log(err);
          setCanAssignUser(false);
          navigate("/");
          showToast.error("Error Checking Permissions for Assign User!");
        });
    }
  }, [loginStatus]);

  useEffect(() => {
    if (!bugId) {
      showToast.error("No Bug Id Specified!");
    } else {
      axios
        .get(`/api/bug/${bugId}`)
        .then((req) => {
          showToast.success("valid Bug Id! Bug Loaded!");
          setValidBugId(true);
          setCurrentBug(req.data.result);
        })
        .catch((err) => {
          setValidBugId(false);
          setCurrentBug(null);
          showToast.error("Invalid Bug Id Specified!");
          console.log(err);
        });
    }
  }, [bugId]);

  function onUserIdSearch() {
    axios
      .get(`/api/user/${userIdInput}`, {
        params: { keywords: userNameInput },
      })
      .then((req) => {
        console.log(req.data.result);
        setFoundUsers([...req.data.result]);
      })
      .catch((err) => {
        console.log(err);
        showToast.warning("No Users Found!");
        setFoundUsers([]);
      });
  }

  function onUserNameSearch() {
    axios
      .get("/api/user/list", {
        params: { keywords: userNameInput },
      })
      .then((req) => {
        console.log(req.data.result);
        setFoundUsers([...req.data.result]);
      })
      .catch((err) => {
        console.log(err);
        showToast.warning("No Users Found!");
        setFoundUsers([]);
      });
  }

  function onUserSelect(user) {
    setSelectedUser(user);
  }

  function onAssignUser() {
    axios
      .put(`/api/bug/${currentBug._id}/assign`, {
        userId: selectedUser._id,
      })
      .then((req) => {
        console.log(req.data.result);
        
        axios
        .get(`/api/bug/${bugId}`)
        .then((req) => {
          showToast.success("Assigned User!");
          setCurrentBug(req.data.result);
        })
        .catch((err) => {
          console.log(err);
        });
  
      })
      .catch((err) => {
        console.log(err);
        showToast.error("Error Assigning User!");
      });
  }
  return (
    <>
      <div className="p-3">
        <div className="page-bg min-vh-100 rounded">
          <div className="container p-3 text-center">
            <h2 className="fs-2">Assign User To Bug</h2>
            <hr />
            {!bugId && (
              <span className="fs-2 fw-semibold text-danger">No Bug Id Specified! Cant Assign a User!</span>
            )}
            {bugId && validBugId == false && (
              <span className="fs-2 fw-semibold text-danger">
                Invalid Bug Id Specified! Cant Assign a User!
              </span>
            )}
            {bugId && validBugId == true && (
              <>
                <strong className="fs-4">Bug:</strong>
                <BugListItem bugObject={currentBug} />
                <div className="row justify-content-center">
                  <div className="col-4">
                    <label className="form-label fw-semibold" htmlFor="userIdInput">
                      Search by User Id
                    </label>
                    <div className="input-group">
                      <input
                        className="form-control"
                        type="text"
                        name="userIdInput"
                        id="userIdInput"
                        placeholder="User Id"
                        onChange={(evt) => setUserIdInput(evt.target.value)}
                      />
                      <button className="btn btn-primary" onClick={() => onUserIdSearch()}>
                        Search
                      </button>
                    </div>
                  </div>
                  <div className="col-4">
                    <label className="form-label fw-semibold" htmlFor="userNameInput">
                      Search by Name
                    </label>
                    <div className="input-group">
                      <input
                        className="form-control"
                        type="text"
                        name="userNameInput"
                        id="userNameInput"
                        placeholder="User Name"
                        onChange={(evt) => setUserNameInput(evt.target.value)}
                      />
                      <button className="btn btn-primary" onClick={() => onUserNameSearch()}>
                        Search
                      </button>
                    </div>
                  </div>
                  <hr className="mt-1 mb-0" />
                </div>
                <div className="row mt-2 justify-content-center">
                  <h3 className="fs-3">Users Found</h3>
                  {foundUsers.length == 0 && (
                    <span className="text-danger fw-semibold fs-4">No Found Users!</span>
                  )}
                  {foundUsers.map((user) => (
                    <button
                      className={
                        "btn col-3 bg-white m-1" +
                        (selectedUser && selectedUser._id == user._id
                          ? " border border-2 border-primary"
                          : "")
                      }
                      key={user._id}
                      onClick={() => onUserSelect(user)}
                    >
                      <BugAssignUserItem user={user} />
                    </button>
                  ))}
                  <hr />
                </div>
                {selectedUser && (
                  <div className="mt-3">
                    <div>
                      <span>
                        <strong className="fs-5">Selected User:</strong> <br />
                        <strong>Id:</strong> {selectedUser._id}
                        <br />
                        <strong>Name:</strong> {selectedUser.fullName}
                      </span>
                    </div>
                    <button className="btn btn-success" onClick={() => onAssignUser()}>
                      Assign User
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

export default BugAssign;
