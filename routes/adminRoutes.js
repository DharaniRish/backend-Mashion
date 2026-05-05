import express from "express";
import { deleteUser, getDashboard, getUsers, updateUser } from "../controllers/adminController.js";
import { getOrders, updateOrderStatus } from "../controllers/orderController.js";
import { admin, protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect, admin);
router.get("/dashboard", getDashboard);
router.get("/users", getUsers);
router.route("/users/:id").put(updateUser).delete(deleteUser);
router.get("/orders", getOrders);
router.put("/orders/:id/status", updateOrderStatus);

export default router;
