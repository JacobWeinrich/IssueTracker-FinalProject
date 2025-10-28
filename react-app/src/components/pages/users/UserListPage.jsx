/* eslint-disable react/prop-types */
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import apiClient from "../../../config/axios";
import UserListItem from "./UserListItem";
import Pagination from "../../common/Pagination";

function UserListPage({ loginStatus, showToast }) {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [hasPermission, setHasPermission] = useState(null);
  const [canEdit, setCanEdit] = useState(false);
  const [userArray, setUserArray] = useState([]);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    pageSize: 5,
    totalCount: 0,
    totalPages: 0
  });

  const defaultFilters = {
    sortBy: null,
    invertSort: false,
    keywords: "",
    roles: "",
    minAge: null,
    maxAge: null,
    pageNumber: 1,
    pageSize: 5,
  };
  const [sortByInput, setSortByInput] = useState(defaultFilters.sortBy);
  const [invertSortBy, setInvertSortBy] = useState(defaultFilters.invertSort);
  const [keywordsInput, setKeywordsInput] = useState(defaultFilters.keywords);
  const [rolesInput, setRolesInput] = useState(defaultFilters.roles);
  const [minAgeInput, setMinAgeInput] = useState(defaultFilters.minAge);
  const [maxAgeInput, setMaxAgeInput] = useState(defaultFilters.maxAge);
  const [pageNumber, setPageNumber] = useState(defaultFilters.pageNumber);
  const [pageSize, setPageSize] = useState(defaultFilters.pageSize);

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
          // Only fetch user list if user has permission
          apiClient
            .get("/api/user/list")
            .then((req) => {
              setUserArray(req.data.result);
              if (req.data.pagination) {
                setPagination(req.data.pagination);
              }
              console.log(req.data.result);
              setIsLoading(false);
            })
            .catch((err) => {
              console.log(err.response.status);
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

    // Check canEditAnyUser permission separately
    apiClient
      .post("/api/user/hasPermission", { permission: "canEditAnyUser" })
      .then((req) => {
        let hasPerm = false;
        hasPerm = req.data.hasPermission;
        console.log("canEditAnyUser permission:", hasPerm);
        setCanEdit(hasPerm);
      })
      .catch((err) => {
        setCanEdit(false);
        console.log(err);
      });
  }, [loginStatus]);
  useEffect(() => {
    console.log("component mounted");
    console.log("loginStatus:", loginStatus);
    console.log("isLoading:", isLoading);
    console.log("hasPermission:", hasPermission);
    if (loginStatus == false) {
      navigate("/page/login");
      showToast.warning("Must Be LoggedIn!");
    } else if (isLoading == false && hasPermission == false) {
      console.log("Redirecting due to no permission");
      showToast.warning("Invalid Permission Level!");
      navigate("/"); // Redirect to home page when permission is denied
    }
  }, [loginStatus, hasPermission, isLoading]);

  function searchBugs(useDefaults = false) {
    setIsLoading(true);
    let paramValues;
    if (useDefaults == true) {
      paramValues = { ...defaultFilters };
    } else {
      paramValues = {
        keywords: keywordsInput,
        role: rolesInput,
        minAge: minAgeInput,
        maxAge: maxAgeInput,
        sortBy: sortByInput,
        sortByInvert: invertSortBy,
        pageNumber: pageNumber,
        pageSize: pageSize,
      };
    }
    apiClient
      .get("/api/user/list", {
        params: { ...paramValues },
      })
      .then((req) => {
        setUserArray(req.data.result);
        if (req.data.pagination) {
          setPagination(req.data.pagination);
        }
        // console.log(req.data.result);
        setIsLoading(false);
      })
      .catch((err) => {
        setUserArray([]);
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
    setRolesInput(defaultFilters.roles);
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
      role: rolesInput,
      minAge: minAgeInput,
      maxAge: maxAgeInput,
      sortBy: sortByInput,
      sortByInvert: invertSortBy,
      pageNumber: pageNum,
      pageSize: pageSize,
    };
    apiClient
      .get("/api/user/list", {
        params: { ...paramValues },
      })
      .then((req) => {
        setUserArray(req.data.result);
        if (req.data.pagination) {
          setPagination(req.data.pagination);
        }
        // console.log(req.data.result);
        setIsLoading(false);
      })
      .catch((err) => {
        setUserArray([]);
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

  return (
    <>
      <div className="p-3">
        <div className="page-bg min-vh-100 rounded">
          <div className="container p-3">
            <h2 className="text-center">Users List</h2>
            <hr />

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
                            Roles
                          </label>
                          <input
                            type="text"
                            className="form-control"
                            name="searchInput"
                            id="classificationSearch"
                            value={rolesInput}
                            onChange={(evt) => setRolesInput(evt.target.value)}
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
                                <option value={"givenName"} selected={sortByInput == null && false}>
                                  GivenName
                                </option>
                                <option value={"familyName"} selected={sortByInput == null && false}>
                                  FamilyName
                                </option>
                                <option value={"role"} selected={sortByInput == null && false}>
                                  Role
                                </option>
                                <option value={"newest"} selected={sortByInput == null && false}>
                                  Newest
                                </option>
                                <option value={"oldest"} selected={sortByInput == null && false}>
                                  Oldest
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
            <div className="row">
              {isLoading == false &&
                hasPermission == true &&
                userArray.map((user) => <UserListItem key={user._id} userObject={user} canEdit={canEdit} />)}
            </div>

            {isLoading == false && userArray.length == 0 && (
              <span className="fs-4 fw-semibold badge bg-warning">No Users Found!</span>
            )}
            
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

export default UserListPage;
