import mongoose from "mongoose";

const ORDER_STATUSES = ["Booked", "Confirmed", "Packed", "Shipped", "Out for Delivery", "Delivered", "Cancelled"];

const orderProductSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    name: { type: String, required: true },
    image: String,
    quantity: { type: Number, required: true, min: 1 },
    price: { type: Number, required: true }
  },
  { _id: false }
);

const deliveryAddressSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true },
    phone: { type: String, required: true },
    street: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    postalCode: { type: String, required: true },
    country: { type: String, required: true, default: "India" }
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    products: [orderProductSchema],
    totalAmount: { type: Number, required: true },
    deliveryAddress: deliveryAddressSchema,
    paymentMethod: { type: String, enum: ["Cash on Delivery", "Online Payment"], required: true },
    paymentStatus: { type: String, enum: ["Pending", "Paid"], required: true, default: "Pending" },
    orderStatus: { type: String, enum: ORDER_STATUSES, required: true, default: "Booked" },
    trackingStatus: { type: String, enum: ORDER_STATUSES, required: true, default: "Booked" },
    cancellationReason: { type: String, default: "" },

    orderItems: [orderProductSchema],
    shippingAddress: deliveryAddressSchema,
    itemsPrice: { type: Number, default: 0 },
    taxPrice: { type: Number, default: 0 },
    shippingPrice: { type: Number, default: 0 },
    totalPrice: { type: Number, default: 0 },
    status: { type: String, default: "Booked" },
    paidAt: Date,
    deliveredAt: Date
  },
  { timestamps: true }
);

orderSchema.pre("validate", function syncOrderAliases(next) {
  if (!this.products?.length && this.orderItems?.length) this.products = this.orderItems;
  if (!this.orderItems?.length && this.products?.length) this.orderItems = this.products;

  if (!this.deliveryAddress && this.shippingAddress) this.deliveryAddress = this.shippingAddress;
  if (!this.shippingAddress && this.deliveryAddress) this.shippingAddress = this.deliveryAddress;

  if (!this.totalAmount && this.totalPrice) this.totalAmount = this.totalPrice;
  if (!this.totalPrice && this.totalAmount) this.totalPrice = this.totalAmount;
  if (!this.itemsPrice) this.itemsPrice = this.totalAmount || this.totalPrice || 0;

  if (!this.orderStatus && this.status) this.orderStatus = this.status === "Processing" ? "Booked" : this.status;
  if (!this.status && this.orderStatus) this.status = this.orderStatus;
  if (this.orderStatus) this.status = this.orderStatus;

  if (!this.trackingStatus && this.orderStatus) this.trackingStatus = this.orderStatus;
  if (!this.paymentStatus) this.paymentStatus = this.paymentMethod === "Online Payment" ? "Paid" : "Pending";
  if (this.paymentStatus === "Paid" && !this.paidAt) this.paidAt = new Date();
  if (this.orderStatus === "Delivered" && !this.deliveredAt) this.deliveredAt = new Date();

  next();
});

export { ORDER_STATUSES };
export default mongoose.models.Order || mongoose.model("Order", orderSchema);
