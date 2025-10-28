function hasRole(roleInput = null) {
  return (req, res, next) => {
    const authRoles = req.auth.role;
    let hasRoles = false;
    authRoles.forEach((role) => {
      if (role == roleInput) {
        hasRoles = true;
        return next();
      }
    });
    if (!hasRoles) {
      return res.status(401).json({ message: "Does Not Have That Role!" });
    }
  };
}

export { hasRole };
