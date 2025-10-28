/* eslint-disable react/prop-types */
import { useNavigate } from "react-router-dom";

function UserListItem({ userObject, canEdit }) {
  const navigate = useNavigate();

  return (
    <>
      <div className="card col-12 col-sm-10 col-md-4">
        <div className="card-body">
          <h5 className="card-title">{userObject.fullName}</h5>
          <div className="row mb-2 justify-content-center">
            {userObject.role.map((role, index) => (
              <div className={"text-center p-0 " + (role == "customer" ? "col-3" : "col-4")} key={index}>
                {role == "customer" ? (
                  <span className="badge bg-danger">{role}</span>
                ) : (
                  <span className="badge bg-primary">{role}</span>
                )}
              </div>
            ))}
          </div>

          {canEdit == true && (
            <button
              className="btn btn-sm btn-secondary"
              onClick={() => navigate(`/page/users/list/edit/${userObject._id}`)}
            >
              Edit
            </button>
          )}
        </div>
      </div>
    </>
  );
}

export default UserListItem;
