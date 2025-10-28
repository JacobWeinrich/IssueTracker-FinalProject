/* eslint-disable react/prop-types */
import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";

function BugClassifyPage({ showToast }) {
  const { bugId } = useParams();

  const [selectedClassification, setSelectedClassification] = useState();

  const [bugFound, setBugFound] = useState(false);
  const [bugID, setBugID] = useState(null);
  const [bugTitle, setBugTitle] = useState(null);
  const [bugIsClosed, setBugIsClosed] = useState(null);
  const [bugClassification, setBugClassification] = useState(null);
  const [bugCreatedBy, setBugCreatedBy] = useState(null);
  const [bugAssignedTo, setBugAssignedTo] = useState(null);
  const [bugCreatedOn, setBugCreatedOn] = useState(null);

  useEffect(() => {
    if (bugId) {
      axios
        .get(`/api/bug/${bugId}`)
        .then((req) => {
          setBugID(req.data.result._id);
          setBugTitle(req.data.result.title);
          setBugIsClosed(req.data.result.isClosed);
          setBugClassification(req.data.result.classification.classification);
          setSelectedClassification(req.data.result.classification.classification);
          setBugCreatedBy(req.data.result.createdBy.fullName);
          if (!req.data.result.assigned) {
            setBugAssignedTo("UnAssigned");
          } else {
            setBugAssignedTo(req.data.result.assigned.fullName);
          }
          console.log({ ...req.data.result });
          const date = new Date(req.data.result.createdOn);
          setBugCreatedOn(`${date.getMonth() + 1}/
          ${date.getDate()}/${date.getFullYear()}`);
          setBugFound(true);
        })
        .catch((err) => {
          console.log(`Bug Find Error:`);
          console.log(err);
        });
    }
  }, []);

  function onSubmit() {
    axios
      .put(`/api/bug/${bugId}/classify`, {
        classification: selectedClassification,
      })
      .then(() => {
        showToast.success("Updated Bug Successfully");
        setBugClassification(selectedClassification);
      })
      .catch((err) => {
        console.log(err);
        showToast.warning("Updated Bug Failed");
      });
  }

  return (
    <>
      <div className="p-3">
        <div className="page-bg min-vh-100 rounded">
          <div className="container p-3">
            <h2 className="text-center">Bug Classify</h2>
            <hr />
            <div className="row justify-content-center">
              <div className="col-4">
                <select
                  className="form-select"
                  aria-label="Default select example"
                  onChange={(evt) => setSelectedClassification(evt.target.selectedOptions[0].value)}
                >
                  <option
                    value={"unclassified"}
                    selected={bugClassification == "unclassified" ? true : false}
                  >
                    Unclassified
                  </option>
                  <option value={"approved"} selected={bugClassification == "approved" ? true : false}>
                    Approved
                  </option>
                  <option value={"unapproved"} selected={bugClassification == "unapproved" ? true : false}>
                    UnApproved
                  </option>
                  <option value={"duplicate"} selected={bugClassification == "duplicate" ? true : false}>
                    Duplicate
                  </option>
                </select>
              </div>
              <div className="row justify-content-center mt-1">
                <button className="btn btn-sm btn-primary col-1" onClick={() => onSubmit()}>
                  Submit
                </button>
              </div>
            </div>

            <hr />
            <h3 className="text-center">Original Bug</h3>
            <div className="row justify-content-center">
              {bugFound == true && (
                <div className="card col-12 col-sm-10 col-md-4">
                  <div className="card-body">
                    <h5 className="card-title">{bugTitle}</h5>
                    <h6 className="card-subtitle text-muted tSize-7">Id: {bugID}</h6>
                    {bugIsClosed == false ? (
                      <span className="badge text-bg-success me-1">Open</span>
                    ) : (
                      <span className="badge text-bg-danger me-1">Closed</span>
                    )}
                    {bugClassification == "approved" && (
                      <span className="badge text-bg-success">Approved</span>
                    )}
                    {bugClassification == "unapproved" && (
                      <span className="badge text-bg-danger">Unapproved</span>
                    )}
                    {bugClassification == "duplicate" && (
                      <span className="badge text-bg-danger">Duplicate</span>
                    )}
                    {bugClassification == "unclassified" && (
                      <span className="badge text-bg-warning">Unclassified</span>
                    )}

                    <p className="card-text mt-2 mb-0">
                      <span className="fw-semibold">CreatedOn</span>: {bugCreatedOn}
                    </p>
                    <p className="card-text mb-0">
                      <span className="fw-semibold">CreatedBy</span>: {bugCreatedBy}
                    </p>
                    <p className="card-text mb-1">
                      <span className="fw-semibold">AssignedTo</span>:{" "}
                      {bugAssignedTo == null ? "Unassigned" : bugAssignedTo}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default BugClassifyPage;
