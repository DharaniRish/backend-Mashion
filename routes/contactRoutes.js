import express from "express";

const router = express.Router();

router.post("/", (req, res) => {
  const { name, email, subject, message } = req.body;

  if (!name || !email || !subject || !message) {
    res.status(400);
    throw new Error("Please fill all contact fields");
  }

  res.status(201).json({ message: "Message sent successfully" });
});

export default router;
