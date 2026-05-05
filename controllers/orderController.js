import Cart from "../models/Cart.js";
import Order from "../models/orderModel.js";

const normalizeProducts = (body) => {
  if (body.products?.length) return body.products;
  if (body.orderItems?.length) return body.orderItems.map((item) => ({
    product: item.product || item.productId,
    name: item.name,
    image: item.image,
    quantity: item.quantity,
    price: item.price
  }));
  if (body.productId) return [{
    product: body.productId,
    name: body.name,
    image: body.image,
    quantity: body.quantity || 1,
    price: body.price || body.totalAmount || 0
  }];
  return [];
};

export const createOrder = async (req, res) => {
  const products = normalizeProducts(req.body);
  const deliveryAddress = req.body.deliveryAddress || req.body.shippingAddress;
  const totalAmount = req.body.totalAmount ?? req.body.totalPrice;
  const paymentMethod = req.body.paymentMethod || "Cash on Delivery";
  const paymentStatus = req.body.paymentStatus || (paymentMethod === "Online Payment" ? "Paid" : "Pending");

  if (!products.length) {
    res.status(400);
    throw new Error("No order items");
  }

  const order = await Order.create({
    user: req.user._id,
    products,
    totalAmount,
    deliveryAddress,
    paymentMethod,
    paymentStatus,
    orderStatus: req.body.orderStatus || "Booked",
    trackingStatus: req.body.trackingStatus || req.body.orderStatus || "Booked",
    cancellationReason: "",
    orderItems: products,
    shippingAddress: deliveryAddress,
    itemsPrice: req.body.itemsPrice ?? totalAmount,
    taxPrice: req.body.taxPrice ?? 0,
    shippingPrice: req.body.shippingPrice ?? 0,
    totalPrice: totalAmount,
    status: req.body.orderStatus || "Booked",
    paidAt: paymentStatus === "Paid" ? new Date() : undefined
  });

  if (req.body.clearCart !== false) {
    await Cart.findOneAndUpdate({ user: req.user._id }, { items: [] });
  }

  res.status(201).json(order);
};

export const getMyOrders = async (req, res) => {
  res.json(await Order.find({ user: req.user._id }).populate("products.product", "name images price").sort({ createdAt: -1 }));
};

export const getOrderById = async (req, res) => {
  const order = await Order.findById(req.params.id).populate("user", "name email");
  if (!order) {
    res.status(404);
    throw new Error("Order not found");
  }
  if (!req.user.isAdmin && order.user._id.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error("Not authorized to view this order");
  }
  res.json(order);
};

export const getOrders = async (req, res) => {
  res.json(await Order.find().populate("user", "name email").sort({ createdAt: -1 }));
};

export const updateOrderStatus = async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) {
    res.status(404);
    throw new Error("Order not found");
  }
  const nextStatus = req.body.orderStatus || req.body.status;
  order.orderStatus = nextStatus === "Processing" ? "Booked" : nextStatus || order.orderStatus;
  order.trackingStatus = order.orderStatus;
  order.status = order.orderStatus;
  if (order.orderStatus === "Delivered") order.deliveredAt = new Date();
  await order.save();
  res.json(order);
};

export const cancelOrder = async (req, res) => {
  const order = await Order.findById(req.params.id);

  if (!order) {
    res.status(404);
    throw new Error("Order not found");
  }

  if (order.user.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error("Not authorized to cancel this order");
  }

  if (["Delivered", "Cancelled"].includes(order.orderStatus)) {
    res.status(400);
    throw new Error("Order cannot be cancelled");
  }

  order.orderStatus = "Cancelled";
  order.trackingStatus = "Cancelled";
  order.status = "Cancelled";
  order.cancellationReason = req.body.cancellationReason || "No reason provided";
  await order.save();

  res.json(order);
};
