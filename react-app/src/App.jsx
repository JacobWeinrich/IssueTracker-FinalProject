//- React Imports
import { Routes, Route, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
//- Axios Imports
import apiClient from "./config/axios";
//- Show Toast Imports
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import showToast from "./scripts/showToast"; //? custom script for ShowToast
//- Bootstrap Imports
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.min.js";
//- Custom Css
import "./css/App.css";
import "./css/Fonts.css";
import "./css/TextColors.css";
import "./css/Backgrounds.css";
//- React Component Imports
//? All Page Components
import NavBarComp from "./components/page-comps/NavbarComp";
import FooterComp from "./components/page-comps/FooterComp";
import HomePage from "./components/pages/HomePage";
//? Auth Page Components
import LoginPage from "./components/auth-pages/LoginPage";
import RegisterPage from "./components/auth-pages/RegisterPage";
//? Bug Page Components
import BugListPage from "./components/pages/bugs/BugListPage";
import EditBugPage from "./components/pages/bugs/EditBugPage";
import BugViewPage from "./components/pages/bugs/BugViewPage";
import BugReportPage from "./components/pages/bugs/BugReportPage";
//? User Page Components
import UserListPage from "./components/pages/users/UserListPage";
import UserEditorPage from "./components/pages/users/UserEditorPage";
import BugClassifyPage from "./components/pages/bugs/BugClassifyPage";
import LiveChatComp from "./components/page-comps/comp-parts/LiveChatComp";
import BugAssign from "./components/pages/bugs/BugAssign";
import MyProfilePage from "./components/pages/users/MyProfilePage";

function App() {
  //- UseNavigate Setup
  const navigate = useNavigate();
  //- Login Status
  const [loginStatus, setLoginStatus] = useState(null);
  const [loginUserName, setLoginUserName] = useState("");

  //- Logout Function
  function logout() {
    apiClient
      .post("/api/user/logout")
      .then(() => {
        setLoginStatus(false);
        setLoginUserName("");
        showToast.success("Logout Successful!");
      })
      .catch(() => {
        showToast.warning("Logout Failed: Not Logged In");
        setLoginUserName("");
        setLoginStatus(false);
      });
  }

  //- Check if Logged In
  useEffect(() => {
    apiClient
      .get("/api/user/loginStatus")
      .then((req) => {
        console.log(`LoggedIn?: ${req.data.loggedIn}, User: ${req.data.name}`);
        setLoginStatus(req.data.loggedIn);
        setLoginUserName(req.data.name);
      })
      .catch((err) => {
        setLoginStatus(false);
        setLoginUserName("");
        console.log(err);
      });
  }, []);

  //- Frontend Return
  return (
    <>
      <div className="">
        <ToastContainer />
        
        {/* School Project Disclaimer Banner */}
        <div className="alert alert-info text-center mb-0 border-0 rounded-0 disclaimer-banner">
          <div className="container">
            <i className="fas fa-graduation-cap me-2"></i>
            <strong>School Project:</strong> This is a portfolio project for educational purposes.
          </div>
        </div>
        
        <NavBarComp
          loginStatus={loginStatus}
          setLoginStatus={setLoginStatus}
          showToast={showToast}
          logout={logout}
          loginUserName={loginUserName}
        />
        <div className="min-vh-100 app-bg position-relative">
          <Routes>
            {/*//? Public Routes */}
            <Route path="/" element={<HomePage />} />
            {/*//? Login/Register Routes */}
            <Route
              path="/page/login"
              element={
                <LoginPage
                  navigate={navigate}
                  loginStatus={loginStatus}
                  setLoginStatus={setLoginStatus}
                  logout={logout}
                  loginUserName={loginStatus}
                  setLoginUserName={setLoginUserName}
                />
              }
            />
            <Route
              path="/page/login/register"
              element={
                <RegisterPage
                  navigate={navigate}
                  loginStatus={loginStatus}
                  setLoginStatus={setLoginStatus}
                  loginUserName={loginStatus}
                  setLoginUserName={setLoginUserName}
                />
              }
            />
            {/*//? User Routes */}
            <Route
              path="/page/users/list"
              element={<UserListPage loginStatus={loginStatus} showToast={showToast} />}
            />
            <Route
              path="/page/users/list/edit/:userId"
              element={<UserEditorPage loginStatus={loginStatus} showToast={showToast} />}
            />
              <Route
              path="/page/users/me"
              element={<MyProfilePage loginStatus={loginStatus} showToast={showToast} />}
            />

            {/*//? Bug Routes */}
            <Route
              path="/page/bugs/list"
              element={<BugListPage loginStatus={loginStatus} showToast={showToast} />}
            />
            <Route
              path="/page/bugs/list/view/:bugId"
              element={<BugViewPage loginStatus={loginStatus} showToast={showToast} />}
            />
            <Route
              path="/page/bugs/list/view"
              element={<BugViewPage loginStatus={loginStatus} showToast={showToast} />}
            />
            {/*//? Creator Edit is to tell EditBugPage that /my/:bugId is there */}
            <Route
              path="/page/bugs/list/edit/my/:bugId"
              element={<EditBugPage creatorEdit={true} showToast={showToast} />}
            />
            <Route
              path="/page/bugs/list/edit/:bugId"
              element={<EditBugPage creatorEdit={false} showToast={showToast} />}
            />
            <Route
              path="/page/bugs/list/classify/:bugId"
              element={<BugClassifyPage showToast={showToast} />}
            />
            <Route
              path="/page/bugs/report"
              element={<BugReportPage loginStatus={loginStatus} showToast={showToast} />}
            />
            <Route
              path="/page/bugs/assignUser/"
              element={<BugAssign loginStatus={loginStatus} showToast={showToast} />}
            />
            <Route
              path="/page/bugs/assignUser/:bugId"
              element={<BugAssign loginStatus={loginStatus} showToast={showToast} />}
            />
          </Routes>
          <div className="live-chat-container">
            <LiveChatComp loginUserName={loginUserName} loginStatus={loginStatus} />
          </div>
        </div>

        <FooterComp />
      </div>
    </>
  );
}

export { App };
