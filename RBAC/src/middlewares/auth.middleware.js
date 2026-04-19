import mongoose from "mongoose";
import jwt from "jsonwebtoken";

function verifyToken(req, res, next) {
  let token;
  const authHeader = req.headers?.Authorization || req.headers?.authorization;
  console.log("outside");
  if (authHeader && authHeader.startsWith("Bearer")) {
    token = authHeader.split(" ")[1];
    console.log("inside");

    if (!token)
      return res
        .status(401)
        .json({ message: "No token, authorization denied" });

    try {
      const decode = jwt.verify(token, process.env.JWT_SECRET);
      req.user = decode;

      console.log("Decoded user ", req.user);
      next();
    } catch (error) {
      return res.status(400).json({ message: "Token is not valid" });
    }
  } else
    return res.status(401).json({ message: "No token, authorization denied" });
}

export default verifyToken;
