import { Router } from "express";
import userModel from "../models/user.model.js";
import {
  register,
  getMe,
  refreshToken,
  logout,
  login,
} from "../contollers/auth.controller.js";

const authRouter = Router();

authRouter.post("/register", register);

authRouter.get("/get-me", getMe);

authRouter.get("/refresh-token", refreshToken);

authRouter.get("/logout", logout);

authRouter.post("/login", login);

export default authRouter;
