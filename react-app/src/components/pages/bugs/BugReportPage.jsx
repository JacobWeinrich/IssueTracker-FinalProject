/* eslint-disable react/prop-types */
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import apiClient from "../../../config/axios";

function BugReportPage({ loginStatus, showToast }) {
  const navigate = useNavigate();

  const [titleInputValue, setTitleInputValue] = useState("");
  const [descriptionInputValue, setDescriptionInputValue] = useState("");
  const [stepsToReproduceInputValue, setStepsToReproduceInputValue] = useState("");
  const [lastReportTime, setLastReportTime] = useState(null);
  const [coolDownTime, setCoolDownTime] = useState(0);
  
  useEffect(() => {
    console.log("component mounted");
    if (loginStatus == false) {
      navigate("/page/login");
      showToast.warning("Must Be LoggedIn!");
    }
  }, [loginStatus]);

  function onSubmit() {
    if (
      !(
        titleInputValue.length > 0 &&
        descriptionInputValue.length > 0 &&
        stepsToReproduceInputValue.length > 0
      )
    ) {
      showToast.error("Fields Must Not Be Empty");
    } else {
      if (lastReportTime == null || lastReportTime < new Date()) {
        apiClient
          .post(`/api/bug/new`, {
            title: titleInputValue,
            description: descriptionInputValue,
            stepsToReproduce: stepsToReproduceInputValue,
          })
          .then(() => {
            showToast.success("New Bug has been Reported!");
            setLastReportTime(new Date().setSeconds(new Date().getSeconds() + 3));
            setCoolDownTime(3);
          })
          .catch((err) => {
            console.log(err.response.status);
            showToast.warning("Reporting New Bug Failed");
            setLastReportTime(null);
            setCoolDownTime(0);
          });
      } else {
        showToast.warning("Please wait before reporting another Bug!");
      }
    }
  }

  useEffect(() => {
    if (coolDownTime > 0) {
      const interval = setInterval(() => {
        setCoolDownTime(coolDownTime - 1);
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [coolDownTime]);

  return (
    <>
      <div className="p-3">
        <div className="page-bg min-vh-100 rounded">
          <div className="container p-3">
            <h2 className="text-center">Report New Bug</h2>
            <hr />

            <form className="row justify-content-center" onSubmit={(evt) => evt.preventDefault()}>
              <div className="col-4">
                <label htmlFor="titleInput" className="form-label fw-semibold">
                  Title:
                </label>
                <input
                  className={"form-control " + (titleInputValue.length > 0 ? "is-valid" : "is-invalid")}
                  type="text"
                  name="titleInput"
                  id="titleInput"
                  value={titleInputValue}
                  onChange={(evt) => setTitleInputValue(evt.target.value)}
                />
              </div>
            </form>

            <div className="row justify-content-center">
              <div className="col-4">
                <label htmlFor="descriptionInput" className="form-label fw-semibold">
                  Description:
                </label>
                <textarea
                  className={"form-control " + (descriptionInputValue.length > 0 ? "is-valid" : "is-invalid")}
                  name="descriptionInput"
                  id="descriptionInput"
                  cols="30"
                  rows="3"
                  value={descriptionInputValue}
                  onChange={(evt) => setDescriptionInputValue(evt.target.value)}
                ></textarea>
              </div>
            </div>

            <div className="row justify-content-center">
              <div className="col-4">
                <label htmlFor="stepsToReproduceInput" className="form-label fw-semibold">
                  Steps To Reproduce:
                </label>
                <textarea
                  className={
                    "form-control " + (stepsToReproduceInputValue.length > 0 ? "is-valid" : "is-invalid")
                  }
                  name="stepsToReproduceInput"
                  id="stepsToReproduceInput"
                  cols="30"
                  rows="2"
                  value={stepsToReproduceInputValue}
                  onChange={(evt) => setStepsToReproduceInputValue(evt.target.value)}
                ></textarea>
              </div>
            </div>
            <div className="row justify-content-center mt-2">
              <div className="col-2 text-center">
                <button className="btn btn-primary" onClick={() => onSubmit()}>
                  {coolDownTime > 0 ? `Wait: ${coolDownTime}` : "Report"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default BugReportPage;
