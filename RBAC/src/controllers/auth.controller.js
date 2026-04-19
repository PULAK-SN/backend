import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import userModel from "../models/User.model.js";

async function register(req, res) {
  const { userName, password, role } = req.body;
  const hashedPassword = await bcrypt.hash(password, 10);

  try {
    const newUser = new userModel({ userName, password: hashedPassword, role });
    await newUser.save();
    res
      .status(201)
      .json({ message: `User registered with username : ${userName}` });
  } catch (error) {
    console.error("Error in creating the user ", error);
    res.status(501).json({ message: "Something went wrong" });
  }
}

async function login(req, res) {
  try {
    const { userName, password } = req.body;

    const user = await userModel.findOne({ userName });
    if (!user) return res.status(404).json({ message: "User not found" });
    const passwordMatch = await bcrypt.compare(password, user.password);

    if (!passwordMatch)
      return res.status(400).json({ mesage: "Incorrent credential" });

    const token = jwt.sign(
      {
        id: user._id,
        role: user.role,
      },
      process.env.JWT_SECRET,
      { expiresIn: "1h" },
    );

    res.status(200).json({ token });
  } catch (error) {
    console.error("Error in finding the user ", error);
    res.status(500).json({ message: "Something went wrong" });
  }
}

export { register, login };
