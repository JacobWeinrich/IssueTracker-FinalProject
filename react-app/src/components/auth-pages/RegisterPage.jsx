/* eslint-disable react/prop-types */
import { useState, useEffect } from "react";
import { NavLink } from "react-router-dom";
import axios from "axios";
import showToast from "../../scripts/showToast";

function RegisterPage({ loginStatus, setLoginStatus, navigate }) {
  //? Request Code
  const [resCode, setResCode] = useState("No Request");
  //? Input Values
  const [emailValue, setEmailValue] = useState("Example1@example.com");
  const [passwordValue, setPasswordValue] = useState("ExamplePass");
  const [passwordConfirmValue, setPasswordConfirmValue] = useState("ExamplePass");
  const [fullNameValue, setFullNameValue] = useState("Example Test");
  const [givenNameValue, setGivenNameValue] = useState("Example");
  const [familyNameValue, setFamilyNameValue] = useState("Test");
  //? Valid Check
  const [emailValid, setEmailValid] = useState(true);
  const [passwordValid, setPasswordValid] = useState(true);
  const [passwordConfirmValid, setPasswordConfirmValid] = useState(true);
  const [fullNameValid, setFullNameValid] = useState(true);
  const [givenNameValid, setGivenNameValid] = useState(true);
  const [familyNameValid, setFamilyNameValid] = useState(true);

  //* On Email Value Change
  function onEmailChange(value) {
    if (value.length >= 5) {
      if (value.includes("@") && value.includes(".")) {
        setEmailValid(true);
      } else {
        setEmailValid(false);
      }
    } else {
      setEmailValid(false);
    }
  }

  //* On FullName Value Change
  function onFullNameChange(value) {
    if (value.length >= 1) {
      setFullNameValid(true);
    } else {
      setFullNameValid(false);
    }
  }

  //* On GivenName Value Change
  function onGivenNameChange(value) {
    if (value.length >= 1) {
      setGivenNameValid(true);
    } else {
      setGivenNameValid(false);
    }
  }

  //* On FamilyName Value Change
  function onFamilyNameChange(value) {
    if (value.length >= 1) {
      setFamilyNameValid(true);
    } else {
      setFamilyNameValid(false);
    }
  }

  //* On Password Value Change
  function onPasswordChange(value) {
    if (value.length >= 8) {
      setPasswordValid(true);
      console.log(value);
      console.log(passwordConfirmValue);
      onPasswordConfirmChange(passwordConfirmValue, value);
    } else {
      setPasswordValid(false);
    }
  }

  //* On Confirm Password Value Change
  function onPasswordConfirmChange(value, password = passwordValue) {
    if (value == password) {
      setPasswordConfirmValid(true);
    } else {
      setPasswordConfirmValid(false);
    }
  }

  //? Submit/Register Clicked
  async function onRegisterClick() {
    onPasswordChange(passwordValue);
    onPasswordConfirmChange(passwordConfirmValue);
    onEmailChange(emailValue);
    onFamilyNameChange(familyNameValue);
    onGivenNameChange(givenNameValue);
    onFullNameChange(fullNameValue);

    if (
      passwordValid &&
      passwordConfirmValid &&
      emailValid &&
      fullNameValid &&
      familyNameValid &&
      givenNameValue
    ) {
      await axios
        .post("/api/user/register", {
          email: emailValue,
          password: passwordValue,
          fullName: familyNameValue,
          givenName: givenNameValue,
          familyName: familyNameValue,
        })
        .then((req) => {
          console.log(`Then:`);
          console.log(req);
          setResCode(req.data.code);
          setLoginStatus(true);
          showToast.success("Register User Successful! LoggedIn!");
          navigate("/");
        })
        .catch((err) => {
          setResCode(err.response.data.code); //Gets a response code to determine the point off error
          if (err.response.data.code == "400-email") {
            showToast.warning("Duplicate Email Found!");
          } else if (err.response.data.code == "401-loggedIn") {
            showToast.warning("Already Logged In! Register User Failed!");
          } else if (err.response.data.code == "400-failed") {
            showToast.error("Register Account Failed");
          }
        });
    } else {
      console.log("Fields Not Valid");
    }
  }

  //? Check if Logged In
  useEffect(() => {
    console.log("component mounted");
    if (loginStatus == true) {
      navigate("/page/login");
      showToast.warning("Must NOT be LoggedIn!");
    }
  }, [loginStatus]);

  //- Page View Code
  return (
    <>
      <div className="container p-3">
        <div className="row justify-content-center">
          <div className="bg-white text-center col-lg-5 col-12 rounded p-2">
            <h2 className="aFont-grecian tColor-black fs-2">Register</h2>
            <h4 className="fs-5">
              Or&nbsp;
              <NavLink className="link-success" to="/page/login">
                Login
              </NavLink>
            </h4>
            <hr />
            {/* email */}
            <form id="register-Input">
              <label htmlFor="emailInput" className="form-label">
                Email
              </label>
              <div className="input-group has-validation">
                <input
                  type="text"
                  name="emailInput"
                  id="emailInput"
                  className={`form-control border-1 ${
                    emailValid == null ? "border-secondary" : emailValid ? "is-valid" : "is-invalid"
                  }`}
                  value={emailValue}
                  onChange={(evt) => {
                    setEmailValue(evt.target.value);
                    onEmailChange(evt.target.value);
                  }}
                />
                <div className="invalid-feedback tooltip-transparent">
                  Not Valid Email! Ex: example@examplemail.org
                </div>
              </div>
              {/* Password */}
              <label htmlFor="passwordInput" className="form-label">
                Password <br />
              </label>
              <div className="input-group has-validation">
                <input
                  type="password"
                  name="passwordInput"
                  id="passwordInput"
                  className={`form-control border-1 ${
                    passwordValid == null ? "border-secondary" : passwordValid ? "is-valid" : "is-invalid"
                  }`}
                  value={passwordValue}
                  onChange={(evt) => {
                    setPasswordValue(evt.target.value);
                    onPasswordChange(evt.target.value);
                  }}
                />
                {passwordValid == false && (
                  <div className="invalid-feedback tooltip-transparent">Must be at least 8 Character</div>
                )}
              </div>
              {/* Password Confirm */}
              <label htmlFor="passwordInputConfirm" className="form-label">
                Confirm Password <br />
              </label>
              <div className="input-group has-validation">
                <input
                  type="password"
                  name="passwordInputConfirm"
                  id="passwordInputConfirm"
                  className={`form-control border-1 ${
                    passwordConfirmValid == null
                      ? "border-secondary"
                      : passwordConfirmValid
                      ? "is-valid"
                      : "is-invalid"
                  }`}
                  value={passwordConfirmValue}
                  onChange={(evt) => {
                    setPasswordConfirmValue(evt.target.value);
                    onPasswordConfirmChange(evt.target.value);
                  }}
                />
                {passwordConfirmValid == false && (
                  <div className="invalid-feedback tooltip-transparent">Passwords Must Match</div>
                )}
              </div>
              {/* FullName */}
              <label htmlFor="fullNameInput" className="form-label">
                Full Name <br />
              </label>
              <div className="input-group has-validation">
                <input
                  type="text"
                  name="fullNameInput"
                  id="fullNameInput"
                  className={`form-control border-1 ${
                    fullNameValid == null ? "border-secondary" : fullNameValid ? "is-valid" : "is-invalid"
                  }`}
                  value={fullNameValue}
                  onChange={(evt) => {
                    setFullNameValue(evt.target.value);
                    onFullNameChange(evt.target.value);
                  }}
                />

                <div className="invalid-feedback tooltip-transparent">Must be at least 1 Character</div>
              </div>
              {/* given & family Name */}
              <div className="row">
                {/* Given Name */}
                <div className="col-6">
                  <label htmlFor="givenNameInput" className="form-label">
                    Given Name <br />
                  </label>
                  <div className="input-group has-validation">
                    <input
                      type="text"
                      name="givenNameInput"
                      id="givenNameInput"
                      className={`form-control border-1 ${
                        givenNameValid == null
                          ? "border-secondary"
                          : givenNameValid
                          ? "is-valid"
                          : "is-invalid"
                      }`}
                      value={givenNameValue}
                      onChange={(evt) => {
                        setGivenNameValue(evt.target.value);
                        onGivenNameChange(evt.target.value);
                      }}
                    />
                    <div className="invalid-feedback tooltip-transparent">Must be at least 1 Character</div>
                  </div>
                </div>
                {/* family Name */}
                <div className="col-6">
                  <label htmlFor="familyNameInput" className="form-label">
                    Family Name <br />
                  </label>
                  <div className="input-group has-validation">
                    <input
                      type="text"
                      name="familyNameInput"
                      id="familyNameInput"
                      className={`form-control border-1 ${
                        familyNameValid == null
                          ? "border-secondary"
                          : familyNameValid
                          ? "is-valid"
                          : "is-invalid"
                      }`}
                      value={familyNameValue}
                      onChange={(evt) => {
                        setFamilyNameValue(evt.target.value);
                        onFamilyNameChange(evt.target.value);
                      }}
                    />
                    <div className="invalid-feedback tooltip-transparent">Must be at least 1 Character</div>
                  </div>
                </div>
              </div>
              {/* error Text */}
              {resCode == `400-email` && <div className="tColor-red">User with Email Exists Already?</div>}
              {resCode == `200-added` && <div className="tColor-green">Successfully Registered User</div>}
              {resCode == `401-loggedIn` && (
                <div className="tColor-red">Already Logged In! Register User Failed!</div>
              )}
              {(resCode == `400-failed` || resCode == `500-error`) && (
                <div className="tColor-yellow">Login Request Failed</div>
              )}
              {/* Submit BTN */}
              <button
                className="btn btn-lg btn-success p-1 pe-3 ps-3 mt-2 border-2"
                onClick={(evt) => {
                  onRegisterClick(evt);
                  evt.preventDefault(evt);
                }}
              >
                Register
              </button>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}

export default RegisterPage;
