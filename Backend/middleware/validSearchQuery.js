import { ObjectId } from "mongodb";

const validSearchQuery = (schema, queryName, queryValue) => {
  return (req, res, next) => {
    const dataObject = {};
    dataObject[queryName] = queryValue;
    const validationResult = schema.validate(dataObject, { abortEarly: false });
    console.log(req[queryName]);
    if (validationResult.error) {
      return { valid: false, error: validationResult.error };
    } else {
      return { valid: true };
    }
  };
};

export { validSearchQuery };
