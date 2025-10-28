//- Show Toast Setup
import { toast } from "react-toastify";
const showToast = {};

showToast.default = (message) => {
  toast(message);
};
showToast.success = (message) => {
  toast.success(message);
};
showToast.warning = (message) => {
  toast.warning(message);
};
showToast.error = (message) => {
  toast.error(message);
};
showToast.info = (message) => {
  toast.info(message);
};

export default showToast;
