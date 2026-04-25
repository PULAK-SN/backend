import express from "express";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import authRouter from "./routes/auth.routes.js";

const app = express();

app.use(express.json());
app.use(morgan("dev"));

app.use(cookieParser());

app.use("/api/auth", authRouter);

app.get("/", (req, res) => {
  console.log("Root api");
  res.status(200).json({ message: "Hello world" });
});
export default app;
