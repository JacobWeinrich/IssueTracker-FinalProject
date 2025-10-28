function hasAnyRole() {
  return (req, res, next) => {
    const authRoles = req.auth.role;
    let hasRoles = false;
    authRoles.forEach((role) => {
      if (role != "customer") {
        hasRoles = true;
        return next();
      }
    });
    if (!hasRoles) {
      return res.status(401).json({ message: "Non Staff Account" });
    }
  };
}

export { hasAnyRole };
