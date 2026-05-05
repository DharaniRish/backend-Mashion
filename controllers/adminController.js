import Order from "../models/Order.js";
import Product from "../models/Product.js";
import User from "../models/User.js";

export const getDashboard = async (req, res) => {
  const [salesAgg, users, products, orders, recentOrders] = await Promise.all([
    Order.aggregate([{ $group: { _id: null, total: { $sum: "$totalPrice" } } }]),
    User.countDocuments(),
    Product.countDocuments(),
    Order.countDocuments(),
    Order.find().populate("user", "name").sort({ createdAt: -1 }).limit(6)
  ]);

  res.json({
    sales: salesAgg[0]?.total || 0,
    users,
    products,
    orders,
    recentOrders
  });
};

export const getUsers = async (req, res) => {
  res.json(await User.find().select("-password").sort({ createdAt: -1 }));
};

export const updateUser = async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    res.status(404);
    throw new Error("User not found");
  }
  user.name = req.body.name ?? user.name;
  user.email = req.body.email ?? user.email;
  user.isAdmin = req.body.isAdmin ?? user.isAdmin;
  await user.save();
  res.json({ _id: user._id, name: user.name, email: user.email, isAdmin: user.isAdmin });
};

export const deleteUser = async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    res.status(404);
    throw new Error("User not found");
  }
  await user.deleteOne();
  res.json({ message: "User removed" });
};
