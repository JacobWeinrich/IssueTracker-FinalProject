/* eslint-disable react/prop-types */
function BugAssignUserItem({ user }) {
  return (
    <>
      <div className=" text-start w-100">
        <span><strong>Id:</strong> {user._id}</span>
        <br />
        <span><strong>Name:</strong> {user.fullName}</span>
      </div>
    </>
  );
}

export default BugAssignUserItem;
