import userModel from "../models/user.model.js";
import crypto from "crypto";
import jwt from "jsonwebtoken";
import sessionModel from "../models/session.model.js";

async function register(req, res) {
  const { username, email, password } = req.body;
  if (!username || !email || !password)
    res.status(409).json({
      message: "username, email and password is required for registration",
    });

  const isAlreadyRegistered = await userModel.findOne({
    $or: [{ username }, { email }],
  });

  if (isAlreadyRegistered)
    res.status(409).json({ message: "Username or Email already exists" });

  const hashedPassword = crypto
    .createHash("sha256")
    .update(password)
    .digest("hex");

  const user = await userModel.create({
    username,
    email,
    password: hashedPassword,
  });

  const refreshToken = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });

  const refreshTokenHash = crypto
    .createHash("sha256")
    .update(refreshToken)
    .digest("hex");

  const session = await sessionModel.create({
    user: user._id,
    refreshTokenHash,
    ip: req.ip,
    userAgent: req.headers["user-agent"],
  });

  const accessToken = jwt.sign(
    { id: user._id, sessionId: session._id },
    process.env.JWT_SECRET,
    {
      expiresIn: "15m",
    },
  );

  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure: true,
    sameSite: "strict",
    maxAge: 7 * 24 * 60 * 60 * 1000, //7 days
  });

  res.status(201).json({
    message: "User registerd successfully",
    user: { username: user.username, email: user.email },
    token: accessToken,
  });
}

async function getMe(req, res) {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ message: "Token mnot found" });

  const decoded = jwt.verify(token, process.env.JWT_SECRET);

  console.log(decoded);

  const user = await userModel.findById(decoded.id);
  if (!user) return res.status(401).json({ message: "User not found" });

  res.status(200).json({
    message: "User fetch successfully",
    user: { username: user.username, email: user.email },
  });
}

async function refreshToken(req, res) {
  const refreshToken = req.cookies.refreshToken;
  if (!refreshToken)
    return res.status(401).json({ message: "Refresh token not found" });
  const decoded = jwt.verify(refreshToken, process.env.JWT_SECRET);

  const refreshTokenHash = crypto
    .createHash("sha256")
    .update(refreshToken)
    .digest("hex");

  const session = await sessionModel.findOne({
    refreshTokenHash,
    revoked: false,
  });
  if (!seesion)
    return res.status(200).json({ message: "Invalid refresh token" });

  const accessToken = jwt.sign({ id: decoded.id }, process.env.JWT_SECRET, {
    expiresIn: "15m",
  });

  const newRefreshToken = jwt.sign({ id: decoded.id }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });

  const newRefreshTokenHash = crypto
    .createHash("sha256")
    .update(newRefreshTokenHash)
    .digest("hex");

  session.refreshTokenHash = newRefreshTokenHash;

  await session.save();

  res.cookie("refreshToken", newRefreshToken, {
    httpOnly: true,
    secure: true,
    sameSite: "strict",
    maxAge: 7 * 24 * 60 * 60 * 1000, //7 days
  });

  res.status(200).json({
    message: "Access token refreshed successfully",
    token: accessToken,
  });
}

async function logout(req, res) {
  const refreshToken = req.cookies.refreshToken;
  if (!refreshToken)
    return res.status(401).json({ message: "Token not found" });

  const refreshTokenHash = crypto
    .createHash("sha256")
    .update(refreshToken)
    .digest("hex");

  const session = await sessionModel.findOne({
    refreshTokenHash,
    revoked: false,
  });

  if (!session)
    return res.status(401).json({ message: "Invalid refresh token" });

  session.revoked = true;
  await session.save();
  res.clearCookie("refreshToken");

  res.status(200).json({ message: "Logout successfully" });
}

async function logoutAll(req, res) {
  const refreshToken = req.cookies("refreshToken");

  if (!refreshToken)
    return res.status(401).json({ message: "Refresh token not found" });

  const decoded = jwt.verify(refreshToken, JWT_SECRET);

  await sessionModel.updateMany(
    { user: decoded.id, revoked: false },
    { revoked: true },
  );

  res.clearCookie("refreshToken");

  res.status(200).json({ message: "Logged out from all devices successfully" });
}

async function login(req, res) {
  const { email, password } = req.body;

  const user = await userModel.findOne({ email });
  if (!user) return res.status(401).json({ message: "Invalid credential" });
  const hashedPassword = crypto
    .createHash("sha256")
    .update(password)
    .digest("hex");

  if (hashedPassword !== user.password)
    return res.status(401).json({ message: "Invalid credential" });

  const refreshToken = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });
  const refreshTokenHash = crypto
    .createHash("sha256")
    .update(refreshToken)
    .digest("hex");

  const session = await sessionModel.create({
    user: user._id,
    refreshTokenHash,
    ip: req.ip,
    userAgent: req.headers["user-agent"],
  });

  const accessToken = jwt.sign(
    { id: user._id, sessionId: session._id },
    process.env.JWT_SECRET,
    {
      expiresIn: "15m",
    },
  );

  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure: true,
    sameSite: "strict",
    maxAge: 7 * 24 * 60 * 60 * 1000, //7 days
  });

  res.status(201).json({
    message: "User registerd successfully",
    user: { username: user.username, email: user.email },
    token: accessToken,
  });
}

export { register, getMe, refreshToken, logout, login };
