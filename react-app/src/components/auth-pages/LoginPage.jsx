/* eslint-disable react/prop-types */
import { useState } from "react";
import { NavLink } from "react-router-dom";
import apiClient from "../../config/axios";
import showToast from "../../scripts/showToast";

function LoginPage({ loginStatus, setLoginStatus, loginUserName, setLoginUserName, logout, navigate }) {
  const [resCode, setResCode] = useState("No Request");
  const [emailValue, setEmailValue] = useState("Demo@JakeWeinrich.com");
  const [passwordValue, setPasswordValue] = useState("P@ssw0rd");
  const [passwordValid, setPasswordValid] = useState(true);
  const [emailValid, setEmailValid] = useState(true);

  function onEmailChange(value) {
    console.log(value);
    if (value.length >= 1) {
      setEmailValid(true);
    } else {
      setEmailValid(false);
    }
  }
  function onPasswordChange(value) {
    // passRegExp.test(value)
    if (value.length >= 8) {
      setPasswordValid(true);
    } else {
      setPasswordValid(false);
    }
  }

  async function onLoginClick() {
    onPasswordChange(passwordValue);
    onEmailChange(emailValue);

    if (passwordValid && emailValid) {
      // console.log({ message: "Login", email: emailValue, password: passwordValue });

      await apiClient
        .post(
          "/api/user/login",
          { email: emailValue, password: passwordValue }
          // { headers: { "Content-Type": "application/x-www-form-urlencoded" } }
        )
        .then((req) => {
          console.log(`Then:`);
          console.log(req);
          setResCode(req.data.loggedIn);
          setLoginStatus(true);
          setLoginUserName(req.data.name);
          showToast.success("Login Successful!");
          navigate("/");
        })
        .catch((err) => {
          console.log(`Catch:`);
          console.log(err.response.data.loggedIn);
          setResCode(err.response.data.loggedIn);
          if (err.response.data.loggedIn == false) {
            showToast.warning("Invalid Login Credentials!");
          } else {
            showToast.error("Login Request Failed!");
          }
          setLoginStatus(false);
        });
      // setPasswordValue("");
      // setEmailValue("");
      // setPasswordValid(null);
      // setEmailValid(null);
    } else {
      console.log("Invalid Input For Login");
      // console.log({ message: "Login FAILED", email: emailValue, password: passwordValue });
    }
  }

  return (
    <>
      <div className="container p-4">
        <div className="row justify-content-center">
          <div className="col-lg-6 col-md-8 col-12">
            <div className="page-bg p-4 p-md-5 fade-in">
              {/* Header */}
              <div className="text-center mb-4">
                <h2 className="aFont-grecian tColor-primary tSize-3xl tWeight-semibold mb-3">
                  Welcome Back
                </h2>
                <p className="tColor-secondary tSize-lg">
                  Sign in to your account to continue
                </p>
                <div className="mt-3">
                  <span className="tColor-secondary">Don't have an account? </span>
                  <NavLink className="tColor-primary tWeight-semibold text-decoration-none" to="/page/login/register">
                    Create one here
                  </NavLink>
                </div>
              </div>

              <hr className="hr-2" />

              {/* Login Form */}
              <form id="login-Input" className="mt-4">
                <div className="mb-4">
                  <label htmlFor="emailInput" className="form-label tWeight-semibold tColor-primary">
                    <i className="fas fa-envelope me-2"></i>Email Address
                  </label>
                  <div className="input-group has-validation">
                    <input
                      type="email"
                      name="emailInput"
                      id="emailInput"
                      disabled={loginStatus == true ? true : false}
                      className={`form-control ${
                        emailValid == null ? "" : emailValid ? "is-valid" : "is-invalid"
                      }`}
                      placeholder="Enter your email"
                      value={emailValue}
                      onChange={(evt) => {
                        setEmailValue(evt.target.value);
                        onEmailChange(evt.target.value);
                      }}
                    />
                    <div className="invalid-feedback">
                      Email must be at least <span className="tWeight-semibold">1 character</span>
                    </div>
                  </div>
                </div>

                <div className="mb-4">
                  <label htmlFor="passwordInput" className="form-label tWeight-semibold tColor-primary">
                    <i className="fas fa-lock me-2"></i>Password
                  </label>
                  <div className="input-group has-validation">
                    <input
                      type="password"
                      name="passwordInput"
                      id="passwordInput"
                      disabled={loginStatus == true ? true : false}
                      className={`form-control ${
                        passwordValid == null ? "" : passwordValid ? "is-valid" : "is-invalid"
                      }`}
                      placeholder="Enter your password"
                      value={passwordValue}
                      onChange={(evt) => {
                        setPasswordValue(evt.target.value);
                        onPasswordChange(evt.target.value);
                      }}
                    />
                    {passwordValue.length < 8 && (
                      <div className="invalid-feedback">
                        Password must be at least <span className="tWeight-semibold">8 characters</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Status Messages */}
                <div className="mb-4">
                  {resCode == false && (
                    <div className="alert alert-warning d-flex align-items-center" role="alert">
                      <i className="fas fa-exclamation-triangle me-2"></i>
                      Invalid login credentials!
                    </div>
                  )}
                  {resCode == null && (
                    <div className="alert alert-danger d-flex align-items-center" role="alert">
                      <i className="fas fa-times-circle me-2"></i>
                      Login request failed. Please check your email format!
                    </div>
                  )}
                  {loginStatus == true && (
                    <div className="alert alert-info d-flex align-items-center" role="alert">
                      <i className="fas fa-info-circle me-2"></i>
                      Already logged in! Please logout first.
                    </div>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="text-center">
                  {loginStatus == false ? (
                    <button
                      className="btn btn-primary btn-lg px-5 py-3 tWeight-semibold"
                      onClick={(evt) => {
                        onLoginClick(evt);
                        evt.preventDefault(evt);
                      }}
                    >
                      <i className="fas fa-sign-in-alt me-2"></i>
                      Sign In
                    </button>
                  ) : (
                    <button
                      className="btn btn-warning btn-lg px-5 py-3 tWeight-semibold"
                      onClick={(evt) => {
                        logout();
                        evt.preventDefault(evt);
                      }}
                    >
                      <i className="fas fa-sign-out-alt me-2"></i>
                      Logout
                    </button>
                  )}
                </div>

                {/* Demo Credentials */}
                <div className="mt-4 p-3 bg-light rounded">
                  <h6 className="tColor-primary tWeight-semibold mb-2">
                    <i className="fas fa-info-circle me-2"></i>Demo Credentials
                  </h6>
                  <small className="tColor-secondary">
                    Email: Demo@JakeWeinrich.com<br />
                    Password: P@ssw0rd
                  </small>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default LoginPage;
