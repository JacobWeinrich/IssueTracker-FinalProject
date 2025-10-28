/* eslint-disable react/prop-types */
function BugCommentItem({ comment }) {
  return (
    <>
      <div className="row bg-light p-1 border border-1 border-dark text-start">
        <div className="col-12 col-lg-3 px-0">
          <strong>Id:</strong> {comment.commentId}
        </div>
        <div className="col-12 px-0">
          <strong>Author:</strong> {comment.user.fullName} <strong>| CreatedOn:</strong>{" "}
          {new Date(comment.createdOn).toLocaleTimeString()} -{" "}
          {new Date(comment.createdOn).toLocaleDateString()}
        </div>
        <div className="col-12 col-lg-3 px-0">
          <strong>Message:</strong> {comment.message}
        </div>
      </div>
    </>
  );
}

export default BugCommentItem;
