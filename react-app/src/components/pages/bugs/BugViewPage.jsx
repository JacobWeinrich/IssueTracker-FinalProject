/* eslint-disable react/prop-types */
import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import apiClient from "../../../config/axios";
import BugCommentItem from "./BugCommentItem";

function BugViewPage({ loginStatus, showToast }) {
  const navigate = useNavigate();
  const { bugId } = useParams();
  const [isValid, setIsValid] = useState(false);
  const [isClosed, setIsClosed] = useState(null);
  const [bugObject, setBugObject] = useState([]);
  const [createdOn, setCreatedOn] = useState();
  const [assignedOn, setAssignedOn] = useState();
  const [hasPermission, setHasPermission] = useState(null);
  const [editPermission, setEditPermission] = useState(null);
  const [closePermission, setClosePermission] = useState(null);
  const [commentsArray, setCommentsArray] = useState([]);

  const [commentInput, setCommentInput] = useState("");

  useEffect(() => {
    apiClient
      .post("/api/user/hasPermission", { permission: "canViewData" })
      .then((req) => {
        let hasPerm = false;
        // console.log(`LoggedIn: ${req.data.loggedIn}`);
        hasPerm = req.data.hasPermission;
        console.log(hasPerm);
        setHasPermission(hasPerm);
      })
      .catch((err) => {
        console.log(err);
        setHasPermission(false);
      });

    apiClient
      .post("/api/user/hasPermission", { permission: "canCloseAnyBug" })
      .then((req) => {
        let hasPerm = false;
        // console.log(`LoggedIn: ${req.data.loggedIn}`);
        hasPerm = req.data.hasPermission;
        console.log(hasPerm);
        setClosePermission(hasPerm);
      })
      .catch((err) => {
        console.log(err);
        setClosePermission(false);
      });

     

    if (bugId != null) {
      apiClient
        .get(`/api/bug/${bugId}`)
        .then((req) => {
          setBugObject(req.data.result);
          console.log(req.data.result);
          setIsValid(true);
          setIsClosed(req.data.result.isClosed)
          setCreatedOn(new Date(req.data.result.createdOn));
          if (req.data.result.assigned) {
            setAssignedOn(new Date(req.data.result.assigned.assignedOn));
          } else {
            setAssignedOn(null);
          }
          if (req.data.result.comments) {
            setCommentsArray(req.data.result.comments);
          } else {
            setCommentsArray([]);
          }
        })
        .catch((err) => {
          console.log(err.response.status);
          setIsValid(false);
        });
    } else {
      setIsValid(false);
    }
  }, []);

  useEffect(() => {
    apiClient
      .post("/api/user/hasPermission", { permission: "canEditAnyBug" })
      .then((req) => {
        let hasPerm = false;
        // console.log(`LoggedIn: ${req.data.loggedIn}`);
        hasPerm = req.data.hasPermission;
        console.log(hasPerm);
        setEditPermission(hasPerm);
        console.log(req);

        if (bugObject.createdBy._id == req.data._id) {
          apiClient
            .post("/api/user/hasPermission", { permission: "canEditMyBug" })
            .then((req) => {
              let hasPerm = false;
              // console.log(`LoggedIn: ${req.data.loggedIn}`);
              hasPerm = req.data.hasPermission;
              if (hasPerm) {
                setEditPermission("self");
                console.log("self");
              }
            })
            .catch((err) => {
              console.log(err);
            });
        }
      })
      .catch((err) => {
        console.log(err);
      });
  }, [bugObject]);

  useEffect(() => {
    console.log("component mounted");
    if (loginStatus == false) {
      navigate("/page/login");
      showToast.warning("Must Be LoggedIn!");
    }
  }, [loginStatus]);

  function addComment() {
    if (commentInput.length > 0) {
      apiClient
        .post(`/api/bug/${bugId}/comments/new`, { message: commentInput })
        .then((req) => {
          showToast.success("New Comment Added!");
          setCommentsArray([...commentsArray, req.data.comment]);
          console.log(req);
        })
        .catch((err) => {
          console.log(err);
          showToast.error("New Comment Add FAILED!");
        });
    } else {
      showToast.warning("New Comment Input Must Not Be EMPTY!");
    }
  }

  function toggleClose() {
    apiClient
      .put(`/api/bug/${bugId}/close`, { closed: !isClosed })
      .then((req) => {
        setIsClosed(!isClosed)
        if (!isClosed) {
          showToast.success("Bug Closed!");
        }
        if (isClosed) {
          showToast.success("Bug Opened!");
        }
        console.log(req);
      })
      .catch((err) => {
        console.log(err);
        showToast.error("Bug Close/Open FAILED!");
      });
  }

  return (
    <>
      {loginStatus == true &&
        hasPermission == false &&
        (showToast.warning("Invalid Permission Level!"), navigate("/"))}
      <div className="p-3">
        <div className="page-bg min-vh-100 rounded">
          <h2 className="fs-1 text-center">Bug Viewer</h2>
          <hr className="hr-1" />
          {isValid == false ? (
            <h3>Invalid Bug Id!</h3>
          ) : (
            <div className="container text-center">
              {editPermission == "self" && (
                <button
                  className="btn btn-md btn-primary"
                  onClick={() => navigate(`/page/bugs/list/edit/my/${bugId}`)}
                >
                  Edit Your Bug
                </button>
              )}
              {editPermission == true && (
                <button
                  className="btn btn-md btn-primary"
                  onClick={() => navigate(`/page/bugs/list/edit/${bugId}`)}
                >
                  Edit
                </button>
              )}
              {closePermission == true && (
                <button className="btn btn-md btn-success ms-2" onClick={() => toggleClose()}>
                  Toggle Closed
                </button>
              )}
              <br />
              <span className="fs-4 fw-semibold">Title: </span>
              <span className="fs-4">{bugObject.title}</span>
              <br />
              <span className="fs-4 fw-semibold">Id: </span>
              <span className="fs-4">{bugObject._id}</span>
              <br />
              {/* Open Closed & Classification Tag */}
              {isClosed == false ? (
                <span className="badge text-bg-success me-1">Open</span>
              ) : (
                <span className="badge text-bg-danger me-1">Closed</span>
              )}
              {bugObject.classification == "approved" && (
                <span className="badge text-bg-success">Approved</span>
              )}
              {bugObject.classification == "unapproved" && (
                <span className="badge text-bg-danger">Unapproved</span>
              )}
              {bugObject.classification == "duplicate" && (
                <span className="badge text-bg-danger">Duplicate</span>
              )}
              {bugObject.classification == "unclassified" && (
                <span className="badge text-bg-warning">Unclassified</span>
              )}
              {/* Description */}
              <hr />
              <span className="fs-4 fw-semibold">Description:</span>
              <br />
              <span className="fs-6">{bugObject.description}</span>
              <br />
              <span className="fs-4 fw-semibold">Steps To Reproduce:</span>
              <br />
              <span className="fs-6">{bugObject.stepsToReproduce}</span>
              <hr />
              <div className="created-by">
                <span className="fs-4 fw-semibold">Created By:</span>
                <br />
                <span className="fs-5 fw-semibold">Full Name: </span>
                <span className="fs-5">{bugObject.createdBy.fullName}</span>
                <br />
                <span className="fs-5 fw-semibold">Id: </span>
                <span className="fs-5">{bugObject.createdBy._id}</span>
                <br />
                <span className="fs-5 fw-semibold">Created On: </span>
                <span className="fs-5">
                  {createdOn.getMonth() + 1}/{createdOn.getDate()}/{createdOn.getFullYear()}
                </span>
              </div>
              <hr />
              <span className="fs-4 fw-semibold">Assigned To:</span>
              <br />
              <div className="assigned-to">
                {!bugObject.assigned ? (
                  <span className="badge text-bg-warning fs-6">UnAssigned</span>
                ) : (
                  <div>
                    <span className="fs-5 fw-semibold">Full Name: </span>
                    <span className="fs-5">{bugObject.assigned.fullName}</span>
                    <br />
                    <span className="fs-5 fw-semibold">Id: </span>
                    <span className="fs-5">{bugObject.assigned.assignedTo}</span>
                    <br />
                    <span className="fs-5 fw-semibold">Assigned On: </span>
                    <span className="fs-5">
                      {assignedOn.getMonth() + 1}/{assignedOn.getDate()}/{assignedOn.getFullYear()}
                    </span>
                  </div>
                )}
              </div>
              <hr />
              <div className="comments-view mb-1">
                <h2 className="fs-2">Comments</h2>
                <div className="input-group mb-3">
                  <button
                    className="btn btn-primary"
                    type="button"
                    id="button-addon1"
                    onClick={() => addComment()}
                  >
                    Submit
                  </button>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Input Comment Text"
                    aria-label="New Comment Message Input"
                    aria-describedby="button-addon1"
                    value={commentInput}
                    onChange={(evt) => setCommentInput(evt.target.value)}
                  />
                </div>

                {commentsArray.map((comment, index) => (
                  <BugCommentItem key={index} comment={comment} />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export default BugViewPage;
