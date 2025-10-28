/* eslint-disable react/prop-types */
import { useEffect, useState } from "react";
import profilePic from "../../../assets/images/Profile-PNG-File.png";
import { useNavigate } from "react-router-dom";
import apiClient from "../../../config/axios";

function MyProfilePage({ loginStatus, showToast }) {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [changePasswordMode, setChangePasswordMode] = useState(false);

  const [fullNameInput, setFullNameInput] = useState("");
  const [givenNameInput, setGivenNameInput] = useState("");
  const [familyNameInput, setFamilyNameInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");

  useEffect(() => {
    if (loginStatus == false) {
      navigate("/page/login");
      showToast.warning("Must be LoggedIn");
    } else if (loginStatus == true) {
      apiClient
        .get("/api/user/me")
        .then((req) => {
          setCurrentUser(req.data.result);
          setFullNameInput(req.data.result.fullName);
          setGivenNameInput(req.data.result.givenName);
          setFamilyNameInput(req.data.result.familyName);
          setPasswordInput("");
          console.log(req.data);
        })
        .catch((err) => {
          setCurrentUser(null);
          console.log(err);
        });
    }
  }, [loginStatus]);

  function cancelEdit() {
    setFullNameInput(currentUser.fullName);
    setGivenNameInput(currentUser.givenName);
    setFamilyNameInput(currentUser.familyName);
    setPasswordInput("");
  }
  function cancelPasswordChange() {
    setFullNameInput(currentUser.fullName);
    setGivenNameInput(currentUser.givenName);
    setFamilyNameInput(currentUser.familyName);
    setPasswordInput("");
  }

  function submitUpdate() {
    if (fullNameInput.length > 0 && givenNameInput.length > 0 && familyNameInput.length > 0) {
      apiClient
        .put("/api/user/update/me", {
          fullName: fullNameInput,
          givenName: givenNameInput,
          familyName: familyNameInput,
        })
        .then((req) => {
          showToast.success("Updated Current Users Profile!");
          setCurrentUser({
            ...currentUser,
            fullName: fullNameInput,
            givenName: givenNameInput,
            familyName: familyNameInput,
          });
        })
        .catch((err) => {
          showToast.error("Updating Current Users Profile FAILED!");
          console.log(err);
        });
    }
  }

  function submitPassword() {
    // Check if this is a demo account
    if (currentUser && currentUser.email === "demo@jakeweinrich.com") {
      showToast.warning("Demo account password is locked. Please create another account to test this feature.");
      setChangePasswordMode(false);
      return;
    }

    apiClient
      .put("/api/user/update/me", {
        password: passwordInput,
      })
      .then((req) => {
        showToast.success("Updated Current Users Profile!");
        setCurrentUser({
          ...currentUser,
          password: passwordInput,
        });
        cancelPasswordChange();
        setChangePasswordMode(false);
      })
      .catch((err) => {
        showToast.error("Updating Current Users Profile FAILED!");
        console.log(err);
      });
  }

  return (
    <>
      <div className="p-3">
        <div className="page-bg min-vh-100 rounded p-2">
          <h2 className="fs-2 text-center fw-semibold">Your Profile</h2>
          <hr />
          
          {/* Demo Account Notice */}
          {currentUser && currentUser.email === "demo@jakeweinrich.com" && (
            <div className="alert alert-warning text-center mb-4" role="alert">
              <i className="fas fa-info-circle me-2"></i>
              <strong>Demo Account Notice:</strong> You are currently using a demo account. 
              Password changes are disabled for demo accounts. 
              <a href="/page/login/register" className="alert-link ms-1">Create a new account</a> to test all features.
            </div>
          )}
          
          {currentUser != null && (
            <>
              <div className="row justify-content-center">
                <div className="col-2">
                  <img className="img-fluid" src={profilePic} alt="" />
                </div>
                <div className="col-12 row justify-content-center">
                  <div className="col-2 text-center">
                    {/* Edit Mode */}
                    <button
                      className="btn btn-primary"
                      onClick={() => (
                        setEditMode(!editMode),
                        setChangePasswordMode(false),
                        cancelEdit(),
                        cancelPasswordChange()
                      )}
                    >
                      {editMode ? "Cancel Edit" : "Edit Profile"}
                    </button>
                  </div>
                  <div className="col-2">
                    <button
                      className="btn btn-primary"
                      onClick={() => {
                        // Check if this is a demo account
                        if (currentUser && currentUser.email === "demo@jakeweinrich.com") {
                          showToast.warning("Demo account password is locked. Please create another account to test this feature.");
                          return;
                        }
                        
                        setChangePasswordMode(!changePasswordMode),
                        setEditMode(false),
                        cancelEdit(),
                        cancelPasswordChange()
                      }}
                    >
                      {changePasswordMode ? "Cancel Password Change" : "Change Password"}
                    </button>
                  </div>
                </div>
              </div>
              {changePasswordMode == true && (
                <>
                  <div className="row justify-content-center">
                    <div className="col-4">
                      <label className="form-label" htmlFor="passwordChangeInput">
                        New Password:
                      </label>
                      <input
                        className="form-control"
                        type="password"
                        name="passwordChangeInput"
                        id="passwordChangeInput"
                        value={passwordInput}
                        onChange={(evt) => setPasswordInput(evt.target.value)}
                      />
                    </div>
                    <div className="row justify-content-center">
                      <div className="col-2 text-center">
                        <button className="btn btn-primary" onClick={() => submitPassword()}>
                          Update Password
                        </button>
                      </div>
                    </div>
                  </div>
                </>
              )}
              {editMode == true && (
                <>
                  <div className="row justify-content-center">
                    <div className="col-4">
                      <label className="form-label" htmlFor="fullNameInput">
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
                    </div>
                    <div className="col-4">
                      <label className="form-label" htmlFor="givenNameInput">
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
                    </div>
                    <div className="col-4">
                      <label className="form-label" htmlFor="familyNameInput">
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
                    </div>
                    <div className="col-3 text-center">
                      <button className="btn btn-success" onClick={() => submitUpdate()}>
                        Update
                      </button>
                    </div>
                  </div>
                  <hr />
                </>
              )}
              <div className="row justify-content-center text-center mt-2">
                <div className="col-4">
                  <strong>Full Name: </strong>
                  {currentUser.fullName} <br />
                  <strong>Given Name: </strong>
                  {currentUser.givenName} <br />
                  <strong>Family Name: </strong>
                  {currentUser.familyName}
                </div>
                <div className="col-4">
                  <strong>Email: </strong>
                  {currentUser.email}
                  {currentUser.email === "demo@jakeweinrich.com" && (
                    <div className="mt-2">
                      <span className="badge bg-warning text-dark">
                        <i className="fas fa-lock me-1"></i>
                        Demo Account
                      </span>
                    </div>
                  )}
                </div>
                <div className="col-4">
                  <strong>roles: </strong>
                  <br />
                  {currentUser.role.map((role, index) => (
                    <span key={index}>
                      {role} <br />
                    </span>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
}

export default MyProfilePage;
