/* eslint-disable react/prop-types */
import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import axios from "axios";

function EditBugPage({ creatorEdit, showToast }) {
  const { bugId } = useParams();
  const [bugObject, setBugObject] = useState();

  const [titleInput, setTitleInput] = useState();
  const [descriptionInput, setDescriptionInput] = useState();
  const [stepsToReproduceInput, setStepsToReproduceInput] = useState();

  useEffect(() => {
    if (bugId) {
      axios
        .get(`/api/bug/${bugId}`)
        .then((req) => {
          setBugObject(req.data.result);
          setTitleInput(req.data.result.title);
          setDescriptionInput(req.data.result.description);
          setStepsToReproduceInput(req.data.result.stepsToReproduce);
        })
        .catch((err) => {
          console.log(err.response.status);
          setBugObject(null);
        });
    }
  }, []);

  function editBug() {
    if (creatorEdit) {
      axios
        .put(`/api/bug/${bugId}/my`, {
          title: titleInput,
          description: descriptionInput,
          stepsToReproduce: stepsToReproduceInput,
        })
        .then(() => {
          showToast.success("Updated Bug Successfully");
        })
        .catch((err) => {
          console.log(err.response.status);
          showToast.warning("Updated Bug Failed");
        });
    } else {
      axios
        .put(`/api/bug/${bugId}`, {
          title: titleInput,
          description: descriptionInput,
          stepsToReproduce: stepsToReproduceInput,
        })
        .then(() => {
          showToast.success("Updated Bug Successfully");
        })
        .catch((err) => {
          console.log(err.response.status);
          showToast.warning("Updated Bug Failed");
        });
    }
  }

  return (
    <>
      <div className="p-3">
        <div className="page-bg min-vh-100 rounded">
          <div className="container p-3">
            <h2 className="text-center">Bug Edit</h2>
            <hr />
            {bugObject == null && <span className="text-danger fs-4">Invalid Bug Id</span>}
            {/* Bug Id */}
            <div className="mb-1">
              <label htmlFor="bugIdInput" className="form-label fw-semibold mb-0">
                Bug Id (ReadOnly)
              </label>
              <input
                readOnly
                type="text"
                name="bugIdInput"
                id="bugIdInput"
                className="form-control border-1 border-secondary"
                value={bugId}
              />
            </div>
            {/* Title */}
            <div className="mb-1">
              <label htmlFor="titleInput" className="form-label fw-semibold mb-0">
                Title
              </label>
              <input
                type="text"
                name="titleInput"
                id="titleInput"
                className="form-control border-1 border-secondary"
                value={titleInput}
                onChange={(evt) => setTitleInput(evt.target.value)}
              />
            </div>
            {/* Description */}
            <div className="mb-2">
              <label htmlFor="titleInput" className="form-label fw-semibold mb-0">
                Description
              </label>
              <input
                type="text"
                name="titleInput"
                id="titleInput"
                className="form-control border-1 border-secondary"
                value={descriptionInput}
                onChange={(evt) => setDescriptionInput(evt.target.value)}
              />
            </div>
            {/* Steps To Reproduce */}
            <div className="mb-2">
              <label htmlFor="titleInput" className="form-label fw-semibold mb-0">
                Steps To Reproduce
              </label>
              <input
                type="text"
                name="titleInput"
                id="titleInput"
                className="form-control border-1 border-secondary"
                value={stepsToReproduceInput}
                onChange={(evt) => setStepsToReproduceInput(evt.target.value)}
              />
            </div>
            {/* Submit */}
            <button className="btn btn-md btn-primary" onClick={() => editBug()}>
              Update
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

export default EditBugPage;
