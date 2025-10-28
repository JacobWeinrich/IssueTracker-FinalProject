/* eslint-disable react/prop-types */
import { useNavigate } from "react-router-dom";
import ItemMenuBug from "./ItemMenuBug";

function BugListItem({ bugObject, canClassify, canAssign, canEditBugs }) {
  const navigate = useNavigate();
  const createdOn = new Date(bugObject.createdOn);
  
  // Status badge styling
  const getStatusBadge = (status) => {
    const statusClasses = {
      'Open': 'bg-success',
      'In Progress': 'bg-warning',
      'Closed': 'bg-secondary',
      'Resolved': 'bg-info'
    };
    return statusClasses[status] || 'bg-light';
  };

  return (
    <>
      <div className="card mb-3 border-0 shadow-sm hover-lift">
        <div className="card-body p-4">
          <div className="row align-items-center">
            {/* Title and Actions */}
            <div className="col-12 col-lg-6 mb-3 mb-lg-0">
              <div className="d-flex align-items-start justify-content-between">
                <div className="flex-grow-1">
                  <h5 className="tColor-primary tWeight-semibold mb-2 tSize-lg">
                    <i className="fas fa-bug me-2 tColor-accent"></i>
                    {bugObject.title}
                  </h5>
                  <div className="d-flex align-items-center gap-3">
                    <ItemMenuBug 
                      navigate={navigate} 
                      bugObject={bugObject} 
                      canClassify={canClassify} 
                      canAssign={canAssign} 
                      canEditBugs={canEditBugs} 
                    />
                    <span className="badge bg-primary tSize-xs">
                      ID: {bugObject._id.slice(-8)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Bug Details */}
            <div className="col-12 col-lg-6">
              <div className="row g-3">
                <div className="col-6 col-md-3">
                  <div className="text-center">
                    <div className="tColor-secondary tSize-xs tWeight-semibold mb-1">
                      <i className="fas fa-calendar-alt me-1"></i>Created
                    </div>
                    <div className="tColor-black tSize-sm">
                      {createdOn.getMonth() + 1}/{createdOn.getDate()}/{createdOn.getFullYear()}
                    </div>
                  </div>
                </div>
                
                <div className="col-6 col-md-3">
                  <div className="text-center">
                    <div className="tColor-secondary tSize-xs tWeight-semibold mb-1">
                      <i className="fas fa-user me-1"></i>Created By
                    </div>
                    <div className="tColor-black tSize-sm">
                      {bugObject.createdBy.fullName}
                    </div>
                  </div>
                </div>
                
                <div className="col-6 col-md-3">
                  <div className="text-center">
                    <div className="tColor-secondary tSize-xs tWeight-semibold mb-1">
                      <i className="fas fa-user-check me-1"></i>Assigned To
                    </div>
                    <div className="tColor-black tSize-sm">
                      {bugObject.assigned ? bugObject.assigned.fullName : (
                        <span className="tColor-light">Unassigned</span>
                      )}
                    </div>
                  </div>
                </div>
                
                <div className="col-6 col-md-3">
                  <div className="text-center">
                    <div className="tColor-secondary tSize-xs tWeight-semibold mb-1">
                      <i className="fas fa-tag me-1"></i>Status
                    </div>
                    <div className="tSize-sm">
                      <span className={`badge ${getStatusBadge(bugObject.status || 'Open')} tSize-xs`}>
                        {bugObject.status || 'Open'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default BugListItem;
