import { ObjectId } from "mongodb";

const validId = (route, paramName) => {
  return (req, res, next) => {
    try {
      req[paramName] = new ObjectId(req.params[paramName]);
      return next();
    } catch (err) {
      return res
        .status(400)
        .json({
          route: route,
          error: `${paramName} is not a valid ObjectId`,
          value: req.params[paramName],
        });
    }
  };
};

export { validId };
