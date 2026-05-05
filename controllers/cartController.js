import Cart from "../models/Cart.js";

const populateCart = (query) =>
  query.populate({ path: "items.product", select: "name price images countInStock brand" });

export const getCart = async (req, res) => {
  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) cart = await Cart.create({ user: req.user._id, items: [] });
  res.json(await populateCart(Cart.findById(cart._id)));
};

export const addToCart = async (req, res) => {
  const { productId, quantity = 1 } = req.body;
  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) cart = await Cart.create({ user: req.user._id, items: [] });
  const item = cart.items.find((entry) => entry.product.toString() === productId);
  if (item) item.quantity += Number(quantity);
  else cart.items.push({ product: productId, quantity });
  await cart.save();
  res.json(await populateCart(Cart.findById(cart._id)));
};

export const updateCartItem = async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id });
  const item = cart?.items.find((entry) => entry.product.toString() === req.params.productId);
  if (!item) {
    res.status(404);
    throw new Error("Cart item not found");
  }
  item.quantity = Number(req.body.quantity);
  await cart.save();
  res.json(await populateCart(Cart.findById(cart._id)));
};

export const removeCartItem = async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id });
  cart.items = cart.items.filter((entry) => entry.product.toString() !== req.params.productId);
  await cart.save();
  res.json(await populateCart(Cart.findById(cart._id)));
};

export const clearCart = async (req, res) => {
  const cart = await Cart.findOneAndUpdate({ user: req.user._id }, { items: [] }, { new: true });
  res.json(cart);
};
