/* eslint-disable react/prop-types */
import Avatar from "@mui/material/Avatar";

export default function AvatarComp({ image = "" }) {
  return <Avatar src={image} />;
}
