import { ObjectId } from "mongodb";

const validIdBody = (route, bodyValue) => {
  return (req, res, next) => {
    try {
      req[bodyValue] = new ObjectId(req.body[bodyValue]);
      return next();
    } catch (err) {
      return res.status(400).json({
        route: route,
        error: `${bodyValue} is not a valid ObjectId`,
        value: req.body[bodyValue],
      });
    }
  };
};

export { validIdBody };
