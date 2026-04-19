import express from "express";
import "dotenv/config";
import { connectDB } from "./config/connectDB.js";
import authRouter from "./routes/auth.route.js";
import userRouter from "./routes/user.route.js";

const app = express();

const PORT = process.env.PORT;

// middleware
app.use(express.json());

app.use("/api/auth", authRouter);
app.use("/api/users", userRouter);

connectDB();
app.listen(PORT, () => {
  console.log("App is running on port ", PORT);
});
