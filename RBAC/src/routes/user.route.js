import express from "express";
import verifyToken from "../middlewares/auth.middleware.js";
import authorizedRoles from "../middlewares/role.middleware.js";

const router = express.Router();

// only admin can access this route
router.post("/admin", verifyToken, authorizedRoles("admin"), (req, res) => {
  res.json({ message: "Welcome Admin" });
});

// only admin and manager can access this route

router.post(
  "/manager",
  verifyToken,
  authorizedRoles("admin", "manager"),
  (req, res) => {
    res.json({ message: "Welcome Manager" });
  },
);

// all can access this route
router.post(
  "/user",
  verifyToken,
  authorizedRoles("admin", "manager", "user"),
  (req, res) => {
    res.json({ message: "Welcome User" });
  },
);

export default router;
