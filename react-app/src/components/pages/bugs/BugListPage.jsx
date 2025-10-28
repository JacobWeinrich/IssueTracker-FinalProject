/* eslint-disable react/prop-types */
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import apiClient from "../../../config/axios";
import * as loaders from "react-spinners";
//- Components
// import BugItemComp from "./BugItemComp";
import BugListItem from "./BugListItem";
import Pagination from "../../common/Pagination";

function BugListPage({ loginStatus, showToast }) {
  const [hasPermission, setHasPermission] = useState(null);
  const [canAssignUser, setCanAssignUser] = useState(null);
  const [canClassifyBug, setCanClassifyBug] = useState(null);
  const [canEditBugs, setCanEditBugs] = useState(null);
  const [bugsArray, setBugsArray] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    pageSize: 5,
    totalCount: 0,
    totalPages: 0
  });
  const navigate = useNavigate();

  // filters
  const defaultFilters = {
    sortBy: null,
    invertSort: false,
    keywords: "",
    classification: "",
    minAge: null,
    maxAge: null,
    isClosed: null,
    pageNumber: 1,
    pageSize: 5,
  };
  const [sortByInput, setSortByInput] = useState(defaultFilters.sortBy);
  const [invertSortBy, setInvertSortBy] = useState(defaultFilters.invertSort);
  const [keywordsInput, setKeywordsInput] = useState(defaultFilters.keywords);
  const [classificationInput, setClassificationInput] = useState(defaultFilters.classification);
  const [minAgeInput, setMinAgeInput] = useState(defaultFilters.minAge);
  const [maxAgeInput, setMaxAgeInput] = useState(defaultFilters.maxAge);
  const [isClosedFilter, setIsClosedFilter] = useState(defaultFilters.isClosed);
  const [pageNumber, setPageNumber] = useState(defaultFilters.pageNumber);
  const [pageSize, setPageSize] = useState(defaultFilters.pageSize);

  //- Check if Have Permission to view
  useEffect(() => {
    setIsLoading(true);
    
    // Check canViewData permission first
    apiClient
      .post("/api/user/hasPermission", { permission: "canViewData" })
      .then((req) => {
        let hasPerm = false;
        console.log("Permission API response:", req.data);
        hasPerm = req.data.hasPermission;
        console.log("Setting hasPermission to:", hasPerm);
        setHasPermission(hasPerm);
        
        if (hasPerm) {
          // Only fetch bug list if user has permission
          apiClient
            .get("/api/bug/list")
            .then((req) => {
              setBugsArray(req.data.result);
              if (req.data.pagination) {
                setPagination(req.data.pagination);
              }
              console.log(req.data.result);
              setIsLoading(false);
            })
            .catch((err) => {
              console.log(`Bug List Get ERROR:`);
              console.log(err);
              setIsLoading(false);
            });
        } else {
          // No permission, stop loading
          setIsLoading(false);
        }
      })
      .catch((err) => {
        console.log("Permission check failed:", err);
        setHasPermission(false);
        setIsLoading(false);
      });

    // Check other permissions separately
    apiClient
      .post("/api/user/hasPermission", { permission: "canClassifyAnyBug" })
      .then((req) => {
        let hasPerm = false;
        hasPerm = req.data.hasPermission;
        console.log(`canClassifyAnyBug permission: ${hasPerm}`);
        setCanClassifyBug(hasPerm);
      })
      .catch((err) => {
        console.log(`Has Permission (canClassifyBug) Check ERROR:`);
        console.log(err);
        setCanClassifyBug(false);
      });

    apiClient
      .post("/api/user/hasPermission", { permission: "canReassignAnyBug" })
      .then((req) => {
        let hasPerm = false;
        hasPerm = req.data.hasPermission;
        console.log(`canReassignAnyBug permission: ${hasPerm}`);
        setCanAssignUser(hasPerm);
      })
      .catch((err) => {
        console.log(err);
        setCanAssignUser(false);
        showToast.error("Error Checking Permissions for Assign User!");
      });

    apiClient
      .post("/api/user/hasPermission", { permission: "canEditAnyBug" })
      .then((req) => {
        let hasPerm = false;
        hasPerm = req.data.hasPermission;
        console.log(`canEditAnyBug permission: ${hasPerm}`);
        setCanEditBugs(hasPerm);
      })
      .catch((err) => {
        console.log(err);
        showToast.error("Error Checking Permissions for Edit Bugs!");
        setCanEditBugs(false);
      });
  }, [loginStatus]);

  function searchBugs(useDefaults = false) {
    setIsLoading(true);
    let paramValues;
    if (useDefaults == true) {
      paramValues = { ...defaultFilters };
    } else {
      paramValues = {
        keywords: keywordsInput,
        classification: classificationInput,
        minAge: minAgeInput,
        maxAge: maxAgeInput,
        sortBy: sortByInput,
        sortByInvert: invertSortBy,
        closed: isClosedFilter,
        pageNumber: pageNumber,
        pageSize: pageSize,
      };
    }
    apiClient
      .get("/api/bug/list", {
        params: { ...paramValues },
      })
      .then((req) => {
        setBugsArray(req.data.result);
        if (req.data.pagination) {
          setPagination(req.data.pagination);
        }
        // console.log(req.data.result);
        setIsLoading(false);
      })
      .catch((err) => {
        setBugsArray([]);
        setPagination({
          currentPage: 1,
          pageSize: 5,
          totalCount: 0,
          totalPages: 0
        });
        console.log(`Bug List Get ERROR:`);
        console.log(err);
        setIsLoading(false);
      });
  }

  function clearFilters() {
    setSortByInput(defaultFilters.sortBy);
    setInvertSortBy(defaultFilters.invertSort);
    setKeywordsInput(defaultFilters.keywords);
    setClassificationInput(defaultFilters.classification);
    setIsClosedFilter(defaultFilters.isClosed);
    setMinAgeInput(defaultFilters.minAge);
    setMaxAgeInput(defaultFilters.maxAge);
    setPageNumber(defaultFilters.pageNumber);
    setPageSize(defaultFilters.pageSize);
    searchBugs(true);
  }

  function handlePageChange(newPage) {
    setPageNumber(newPage);
    // Trigger search with new page number directly
    searchBugsWithPage(newPage);
  }

  function searchBugsWithPage(pageNum = pageNumber) {
    setIsLoading(true);
    let paramValues = {
      keywords: keywordsInput,
      classification: classificationInput,
      minAge: minAgeInput,
      maxAge: maxAgeInput,
      sortBy: sortByInput,
      sortByInvert: invertSortBy,
      closed: isClosedFilter,
      pageNumber: pageNum,
      pageSize: pageSize,
    };
    apiClient
      .get("/api/bug/list", {
        params: { ...paramValues },
      })
      .then((req) => {
        setBugsArray(req.data.result);
        if (req.data.pagination) {
          setPagination(req.data.pagination);
        }
        // console.log(req.data.result);
        setIsLoading(false);
      })
      .catch((err) => {
        setBugsArray([]);
        setPagination({
          currentPage: 1,
          pageSize: 5,
          totalCount: 0,
          totalPages: 0
        });
        console.log(`Bug List Get ERROR:`);
        console.log(err);
        setIsLoading(false);
      });
  }

  useEffect(() => {
    console.log("BugListPage component mounted");
    console.log("loginStatus:", loginStatus);
    console.log("isLoading:", isLoading);
    console.log("hasPermission:", hasPermission);
    if (loginStatus == false) {
      navigate("/page/login");
      showToast.warning("Must Be LoggedIn!");
    } else if (hasPermission == false && isLoading == false) {
      console.log("Redirecting due to no permission");
      showToast.warning("Invalid Permission Level!");
      navigate("/"); // Redirect to home page when permission is denied
    }
  }, [loginStatus, hasPermission, isLoading]);

  return (
    <>
      <div className="p-3">
        <div className="page-bg min-vh-100 rounded">
          <div className="container p-3">
            <h2 className="text-center">Bugs List</h2>
            <div className="row justify-content-center">
              <div className="accordion" id="filterCollapse">
                <div className="accordion-item">
                  <h2 className="accordion-header" id="headingOne">
                    <button
                      className="accordion-button collapsed fw-semibold"
                      type="button"
                      data-bs-toggle="collapse"
                      data-bs-target="#filterCollapse-1"
                      aria-expanded="true"
                      aria-controls="filterCollapse-1"
                    >
                      Filters
                    </button>
                  </h2>
                  <div
                    id="filterCollapse-1"
                    className="accordion-collapse collapse"
                    aria-labelledby="headingOne"
                    data-bs-parent="#filterCollapse-1"
                  >
                    <div className="accordion-body">
                      <span className="fs-5"></span>
                      {/* Filters */}
                      <div className="row">
                        {/* Search - Keywords */}
                        <div className="search-inputs col-6 col-lg-4">
                          <label htmlFor="keywordsSearch" className="form-label">
                            Keywords
                          </label>
                          <input
                            type="text"
                            className="form-control"
                            name="searchInput"
                            id="keywordsSearch"
                            value={keywordsInput}
                            onChange={(evt) => setKeywordsInput(evt.target.value)}
                          />
                        </div>
                        {/* Search - Classification */}
                        <div className="search-inputs col-6 col-lg-4">
                          <label htmlFor="classificationSearch" className="form-label">
                            Classification
                          </label>
                          <input
                            type="text"
                            className="form-control"
                            name="searchInput"
                            id="classificationSearch"
                            value={classificationInput}
                            onChange={(evt) => setClassificationInput(evt.target.value)}
                          />
                        </div>
                        {/* Search - SortBy */}
                        <div className="search-inputs col-6 col-lg-4">
                          <div className="mbs-3 row">
                            <div className="col-8">
                              <label className="form-label" htmlFor="inputGroupSelect01">
                                SortBy
                              </label>
                              <select
                                className="form-select"
                                id="inputGroupSelect01"
                                onChange={(evt) => setSortByInput(evt.target.value)}
                              >
                                <option value={""} selected={sortByInput == null && true}>
                                  None
                                </option>
                                <option value={"title"} selected={sortByInput == null && false}>
                                  Title
                                </option>
                                <option value={"description"} selected={sortByInput == null && false}>
                                  Description
                                </option>
                                <option value={"stepsToReproduce"} selected={sortByInput == null && false}>
                                  Steps To Reproduce
                                </option>
                                <option value={"createdOn"} selected={sortByInput == null && false}>
                                  CreatedOn
                                </option>
                              </select>
                            </div>
                            <div className="form-check col-4 align-self-center">
                              <input
                                className="form-check-input"
                                type="checkbox"
                                defaultValue
                                id="invertSortBy"
                                checked={invertSortBy}
                                onChange={(evt) => setInvertSortBy(evt.target.checked)}
                              />
                              <label className="form-check-label" htmlFor="invertSortBy">
                                Invert SortBy
                              </label>
                            </div>
                          </div>
                        </div>

                        {/* Search - MinAge */}
                        <div className="search-inputs col-3 col-lg-2">
                          <label htmlFor="minAgeSearch" className="form-label">
                            MinAge (Days)
                          </label>
                          <input
                            type="number"
                            className="form-control"
                            name="searchInput"
                            id="minAgeSearch"
                            value={minAgeInput}
                            onChange={(evt) => setMinAgeInput(evt.target.value)}
                          />
                        </div>
                        {/* Search - MaxAge */}
                        <div className="search-inputs col-3 col-lg-2">
                          <label htmlFor="maxAgeSearch" className="form-label">
                            MaxAge (Days)
                          </label>
                          <input
                            type="number"
                            className="form-control"
                            name="searchInput"
                            id="maxAgeSearch"
                            value={maxAgeInput}
                            onChange={(evt) => setMaxAgeInput(evt.target.value)}
                          />
                        </div>
                        {/* Search - PageSize */}
                        <div className="search-inputs col-3 col-lg-2">
                          <label htmlFor="minAgeSearch" className="form-label">
                            Page Size
                          </label>
                          <input
                            type="number"
                            className="form-control"
                            name="searchInput"
                            id="minAgeSearch"
                            value={pageSize}
                            onChange={(evt) => setPageSize(evt.target.value)}
                          />
                        </div>
                        {/* Search - PageNumber */}
                        <div className="search-inputs col-3 col-lg-2">
                          <label htmlFor="maxAgeSearch" className="form-label">
                            Page #
                          </label>
                          <input
                            type="number"
                            className="form-control"
                            name="searchInput"
                            id="maxAgeSearch"
                            value={pageNumber}
                            onChange={(evt) => setPageNumber(evt.target.value)}
                          />
                        </div>
                        <div className="col-4">
                          <div className="form-check">
                            <input
                              className="form-check-input"
                              type="radio"
                              name="closedFilters"
                              id="openClosedFilter"
                              defaultChecked
                              checked={isClosedFilter == null && true}
                              value={null}
                              onClick={() => setIsClosedFilter(null)}
                            />
                            <label className="form-check-label" htmlFor="openClosedFilter">
                              Closed & Open
                            </label>
                          </div>
                          <div className="form-check">
                            <input
                              className="form-check-input"
                              type="radio"
                              name="closedFilters"
                              id="onlyClosedFilter"
                              checked={isClosedFilter == true && true}
                              value={true}
                              onClick={() => setIsClosedFilter(true)}
                            />
                            <label className="form-check-label" htmlFor="onlyClosedFilter">
                              Closed Only
                            </label>
                          </div>
                          <div className="form-check">
                            <input
                              className="form-check-input"
                              type="radio"
                              name="closedFilters"
                              id="onlyOpenFilter"
                              checked={isClosedFilter == false && true}
                              value={false}
                              onClick={() => setIsClosedFilter(false)}
                            />
                            <label className="form-check-label" htmlFor="onlyOpenFilter">
                              Open Only
                            </label>
                          </div>
                        </div>

                        {/* End of Filters */}
                      </div>

                      {/* Search BTN */}
                      <button
                        className="btn btn-md p-0 fw-semibold btn-primary col-2"
                        onClick={() => searchBugs()}
                      >
                        Search
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <button className="btn btn-md p-0 fw-semibold btn-info col-2" onClick={() => clearFilters()}>
                Clear Search
              </button>
            </div>
            <br />
            <div className="row justify-content-center">
              {isLoading == true && (
                <span className="fs-2 text-center">{loaders.BeatLoader({ color: "green" })}</span>
              )}
              {isLoading == false &&
                hasPermission == true &&
                bugsArray.map((bug) => (
                  <BugListItem
                    key={bug._id}
                    bugObject={bug}
                    canClassify={canClassifyBug}
                    canAssign={canAssignUser}
                    canEditBugs={canEditBugs}
                  />
                  // <BugItemComp key={bug._id} bugObject={bug} canClassify={canClassifyBug} />
                ))}
              {isLoading == false && bugsArray.length == 0 && (
                <span className="fs-4 fw-semibold badge bg-warning">No Bugs Found!</span>
              )}
            </div>
            
            {/* Pagination */}
            {isLoading == false && hasPermission == true && pagination.totalPages > 1 && (
              <Pagination
                currentPage={pagination.currentPage}
                totalPages={pagination.totalPages}
                onPageChange={handlePageChange}
                totalCount={pagination.totalCount}
                pageSize={pagination.pageSize}
              />
            )}
          </div>
        </div>
      </div>
    </>
  );
}

export default BugListPage;
