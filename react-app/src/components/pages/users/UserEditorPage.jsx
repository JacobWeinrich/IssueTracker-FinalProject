/* eslint-disable react/prop-types */
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import * as loaders from "react-spinners";
import { useEffect, useState } from "react";
function UserEditorPage({ loginStatus, showToast }) {
  const navigate = useNavigate();
  const { userId } = useParams();
  const [canEdit, setCanEdit] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const [userObject, setUserObject] = useState({});
  const [emailInput, setEmailInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [givenNameInput, setGivenNameInput] = useState("");
  const [familyNameInput, setFamilyNameInput] = useState("");
  const [fullNameInput, setFullNameInput] = useState("");
  const [roles, setRoles] = useState([]);

  useEffect(() => {
    setIsLoading(true);
    axios
      .post("/api/user/hasPermission", { permission: "canEditAnyUser" })
      .then((req) => {
        let hasPerm = false;
        // console.log(`LoggedIn: ${req.data.loggedIn}`);
        hasPerm = req.data.hasPermission;
        console.log(hasPerm);
        setCanEdit(hasPerm);
        setIsLoading(false);
      })
      .catch((err) => {
        console.log(err);
        setIsLoading(false);
      });
    if (userId) {
      axios
        .get(`/api/user/${userId}`)
        .then((req) => {
          setUserObject(req.data.result);
          setEmailInput(req.data.result.email);
          setPasswordInput("");
          setGivenNameInput(req.data.result.givenName);
          setFamilyNameInput(req.data.result.familyName);
          setFullNameInput(req.data.result.fullName);
          setRoles(req.data.result.role);
          setIsLoading(false);
        })
        .catch((err) => {
          console.log(err.response.status);
          setUserObject({});
          setIsLoading(false);
        });
    }
  }, []);

  function submitUpdate() {
    const updates = {};
    // updates.email = emailInput;
    updates.givenName = givenNameInput;
    updates.familyName = familyNameInput;
    updates.fullName = fullNameInput;
    updates.role = roles;

    if (passwordInput.length > 0) {
      updates.password = passwordInput;
    }

    axios
      .put(`/api/user/${userId}`, {
        ...updates,
      })
      .then(() => {
        showToast.success("Updated User Successfully");
      })
      .catch((err) => {
        console.log(err);
        console.log(err.response.status);
        showToast.warning("Updated User Failed");
      });
  }
  useEffect(() => {
    console.log("component mounted");
    if (loginStatus == false) {
      navigate("/page/login");
      showToast.warning("Must Be LoggedIn!");
    } else if (canEdit == false && isLoading == false) {
      showToast.warning("Invalid Permission");
      navigate("/");
    }
  }, [loginStatus, canEdit]);

  return (
    <>
      <div className="p-3">
        <div className="page-bg min-vh-100 rounded">
          <div className="container p-3">
            <h2 className="text-center">Users Editor</h2>
            <hr />

            {isLoading == true && (
              <div className="row justify-content-center">
                <span className="fs-2 text-center">{loaders.BeatLoader({ color: "green" })}</span>
              </div>
            )}

            {isLoading == false && canEdit == true && (
              <div>
                <label htmlFor="emailInput" className="form-label">
                  Email (readOnly):
                </label>
                <input
                  className="form-control"
                  type="text"
                  name="emailInput"
                  id="emailInput"
                  readOnly
                  value={emailInput}
                  onChange={(evt) => setEmailInput(evt.target.value)}
                />

                <label htmlFor="passwordInput" className="form-label">
                  Password: (Leave Empty to Not Change)
                </label>
                <input
                  className="form-control"
                  type="text"
                  name="passwordInput"
                  id="passwordInput"
                  value={passwordInput}
                  onChange={(evt) => setPasswordInput(evt.target.value)}
                />

                <label htmlFor="givenNameInput" className="form-label">
                  Given Name:
                </label>
                <input
                  className="form-control"
                  type="text"
                  name="givenNameInput"
                  id="givenNameInput"
                  value={givenNameInput}
                  onChange={(evt) => setGivenNameInput(evt.target.value)}
                />

                <label htmlFor="familyNameInput" className="form-label">
                  Family Name:
                </label>
                <input
                  className="form-control"
                  type="text"
                  name="familyNameInput"
                  id="familyNameInput"
                  value={familyNameInput}
                  onChange={(evt) => setFamilyNameInput(evt.target.value)}
                />

                <label htmlFor="fullNameInput" className="form-label">
                  Full Name:
                </label>
                <input
                  className="form-control"
                  type="text"
                  name="fullNameInput"
                  id="fullNameInput"
                  value={fullNameInput}
                  onChange={(evt) => setFullNameInput(evt.target.value)}
                />

                <button className="btn btn-md btn-primary" onClick={() => submitUpdate()}>
                  Submit Updates
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

export default UserEditorPage;
