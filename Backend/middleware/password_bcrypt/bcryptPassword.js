import bcrypt from "bcrypt";

async function bcryptPassword(
  password,
  saltRounds = Number.parseInt(process.env.BCRYPT_SALTROUNDS) || 10
) {
  const passwordHash = await bcrypt.hash(password, saltRounds);
  return passwordHash;
}

async function bcryptCompare(password, hashedPassword) {
  const valid = await bcrypt.compare(password, hashedPassword);
  return valid;
}

export { bcryptPassword, bcryptCompare };
