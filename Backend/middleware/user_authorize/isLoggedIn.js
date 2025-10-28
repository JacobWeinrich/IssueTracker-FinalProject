function isLoggedIn(isReversed = false) {
  return (req, res, next) => {
    if (isReversed == false) {
      if (!req.auth) {
        return res.status(401).json({ message: "Your are currently not Logged In!" });
      } else {
        return next();
      }
    } else {
      if (req.auth) {
        return res.status(401).json({ message: `Already Logged In!`, code: `401-loggedIn`, auth: req.auth });
      } else {
        return next();
      }
    }
  };
}

export { isLoggedIn };
