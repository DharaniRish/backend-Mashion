import dotenv from "dotenv";
import connectDB from "../config/db.js";
import Cart from "../models/Cart.js";
import Category from "../models/Category.js";
import Order from "../models/Order.js";
import Product from "../models/Product.js";
import User from "../models/User.js";
import Wishlist from "../models/Wishlist.js";

dotenv.config();
await connectDB();

const image = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1200&q=85`;

const categories = [
  {
    name: "Luxury Watches",
    slug: "luxury-watches",
    image: image("photo-1522312346375-d1a52e2b99b3"),
    description: "Precision timepieces with elevated everyday styling."
  },
  {
    name: "Audio",
    slug: "audio",
    image: image("photo-1505740420928-5e560c06d30e"),
    description: "Immersive headphones and refined listening gear."
  },
  {
    name: "Bags",
    slug: "bags",
    image: image("photo-1542291026-7eec264c27ff"),
    description: "Premium carry goods for travel, work, and weekend."
  },
  {
    name: "Home",
    slug: "home",
    image: image("photo-1513506003901-1e6a229e2d15"),
    description: "Design-led essentials for modern living."
  }
];

const seed = async () => {
  await Promise.all([
    User.deleteMany(),
    Product.deleteMany(),
    Category.deleteMany(),
    Cart.deleteMany(),
    Wishlist.deleteMany(),
    Order.deleteMany()
  ]);

  const [admin, customer] = await User.create([
    { name: "Admin User", email: "admin@example.com", password: "admin123", isAdmin: true },
    { name: "Dharani Rao", email: "customer@example.com", password: "customer123" }
  ]);

  const createdCategories = await Category.insertMany(categories);
  const cat = Object.fromEntries(createdCategories.map((item) => [item.slug, item._id]));

  await Product.insertMany([
    {
      name: "Aurelia Chronograph Watch",
      slug: "aurelia-chronograph-watch",
      brand: "Aurelia",
      category: cat["luxury-watches"],
      images: [image("photo-1523275335684-37898b6baf30"), image("photo-1524592094714-0f0654e20314")],
      price: 24999,
      originalPrice: 31999,
      countInStock: 18,
      rating: 4.8,
      numReviews: 42,
      description: "A brushed steel chronograph with sapphire glass, luminous markers, and a tailored leather strap.",
      details: ["Sapphire crystal", "Water resistant to 50m", "Two-year international warranty"],
      featured: true,
      reviews: [{ user: customer._id, name: customer.name, rating: 5, comment: "Beautiful finish and very comfortable." }]
    },
    {
      name: "Noir Studio Headphones",
      slug: "noir-studio-headphones",
      brand: "Noir",
      category: cat.audio,
      images: [image("photo-1546435770-a3e426bf472b"), image("photo-1484704849700-f032a568e944")],
      price: 18999,
      originalPrice: 22999,
      countInStock: 26,
      rating: 4.7,
      numReviews: 67,
      description: "Wireless over-ear headphones tuned for deep detail, active noise cancellation, and long flights.",
      details: ["38-hour battery", "Adaptive ANC", "Memory foam ear cushions"],
      featured: true
    },
    {
      name: "Milano Weekender Duffel",
      slug: "milano-weekender-duffel",
      brand: "Milano",
      category: cat.bags,
      images: [image("photo-1553062407-98eeb64c6a62"), image("photo-1548036328-c9fa89d128fa")],
      price: 12999,
      originalPrice: 15999,
      countInStock: 32,
      rating: 4.6,
      numReviews: 31,
      description: "A structured full-grain leather duffel with smart interior pockets and a detachable shoulder strap.",
      details: ["Full-grain leather", "Cabin friendly", "Cotton twill lining"],
      featured: true
    },
    {
      name: "Luma Ceramic Table Lamp",
      slug: "luma-ceramic-table-lamp",
      brand: "Luma",
      category: cat.home,
      images: [image("photo-1507473885765-e6ed057f782c"), image("photo-1513506003901-1e6a229e2d15")],
      price: 7999,
      originalPrice: 9999,
      countInStock: 20,
      rating: 4.5,
      numReviews: 23,
      description: "A sculptural ceramic lamp with warm diffused light and a woven linen shade.",
      details: ["Dimmable bulb included", "Hand-glazed base", "Warm 2700K tone"],
      featured: true
    },
    {
      name: "Vesper Smart Speaker",
      slug: "vesper-smart-speaker",
      brand: "Vesper",
      category: cat.audio,
      images: [image("photo-1589003077984-894e133dabab"), image("photo-1545454675-3531b543be5d")],
      price: 11999,
      originalPrice: 13999,
      countInStock: 40,
      rating: 4.4,
      numReviews: 54,
      description: "Room-filling sound in a compact aluminum body with voice control and multi-room pairing.",
      details: ["360-degree audio", "Wi-Fi and Bluetooth", "Privacy microphone switch"],
      featured: false
    },
    {
      name: "Atlas Minimal Backpack",
      slug: "atlas-minimal-backpack",
      brand: "Atlas",
      category: cat.bags,
      images: [image("photo-1553062407-98eeb64c6a45"), image("photo-1542291026-7eec264c27ff")],
      price: 8999,
      originalPrice: 10999,
      countInStock: 36,
      rating: 4.6,
      numReviews: 39,
      description: "A weather-resistant commuter backpack with a padded laptop sleeve and clean hardware.",
      details: ["16-inch laptop sleeve", "Recycled nylon shell", "Hidden passport pocket"],
      featured: false
    }
  ]);

  console.log("Seed data imported");
  process.exit();
};

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
