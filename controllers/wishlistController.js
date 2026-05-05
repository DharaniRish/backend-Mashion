import Wishlist from "../models/Wishlist.js";

const populated = (id) => Wishlist.findById(id).populate("products", "name price images rating brand");

export const getWishlist = async (req, res) => {
  let wishlist = await Wishlist.findOne({ user: req.user._id });
  if (!wishlist) wishlist = await Wishlist.create({ user: req.user._id, products: [] });
  res.json(await populated(wishlist._id));
};

export const toggleWishlist = async (req, res) => {
  let wishlist = await Wishlist.findOne({ user: req.user._id });
  if (!wishlist) wishlist = await Wishlist.create({ user: req.user._id, products: [] });
  const productId = req.body.productId;
  const exists = wishlist.products.some((id) => id.toString() === productId);
  wishlist.products = exists
    ? wishlist.products.filter((id) => id.toString() !== productId)
    : [...wishlist.products, productId];
  await wishlist.save();
  res.json(await populated(wishlist._id));
};
