import "dotenv/config";
import crypto from "crypto";
import express from "express";
import cors from "cors";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { PrismaClient } from "@prisma/client";
import { protect, adminOnly } from "./middleware/auth.js";

const app = express();
const prisma = new PrismaClient();
const PORT = process.env.PORT || 5000;

app.use(
  cors({
    origin: process.env.CORS_ORIGIN || "http://localhost:5173",
  })
);
app.use(express.json());

/**
 * Signs a JWT containing the user's id, email, and role.
 */
function signToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
}

/**
 * Generates a unique tracking code in the format HRM-XXXXXX.
 */
async function generateUniqueTrackingCode() {
  while (true) {
    const code = `HRM-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
    const existing = await prisma.shipment.findUnique({
      where: { trackingCode: code },
      select: { id: true },
    });
    if (!existing) {
      return code;
    }
  }
}

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", service: "Hermes Dispatch API" });
});

// 1. POST /api/auth/register
app.post("/api/auth/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "Name, email, and password are required" });
    }

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return res.status(409).json({ message: "Email is already registered" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role: "customer",
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
      },
    });

    const token = signToken(user);
    return res.status(201).json({ token, user });
  } catch (error) {
    console.error("Register error:", error);
    return res.status(500).json({ message: "Server error during registration" });
  }
});

// 2. POST /api/auth/login
app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const token = signToken(user);
    const { password: _, ...safeUser } = user;

    return res.json({ token, user: safeUser });
  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({ message: "Server error during login" });
  }
});

// 3. GET /api/shipments/track/:code (Public)
app.get("/api/shipments/track/:code", async (req, res) => {
  try {
    const { code } = req.params;

    const shipment = await prisma.shipment.findFirst({
      where: {
        trackingCode: {
          equals: code,
          mode: "insensitive",
        },
      },
      include: {
        logs: {
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!shipment) {
      return res.status(404).json({ message: "Shipment not found" });
    }

    return res.json(shipment);
  } catch (error) {
    console.error("Track shipment error:", error);
    return res.status(500).json({ message: "Server error while tracking shipment" });
  }
});

// 4. POST /api/shipments (Protected)
app.post("/api/shipments", protect, async (req, res) => {
  try {
    const {
      senderName,
      senderPhone,
      pickupAddress,
      receiverName,
      receiverPhone,
      deliveryAddress,
      description,
      weightKg,
    } = req.body;

    if (
      !senderName ||
      !senderPhone ||
      !pickupAddress ||
      !receiverName ||
      !receiverPhone ||
      !deliveryAddress ||
      !description ||
      weightKg === undefined
    ) {
      return res.status(400).json({ message: "All shipment fields are required" });
    }

    const parsedWeight = Number(weightKg);
    if (Number.isNaN(parsedWeight) || parsedWeight <= 0) {
      return res.status(400).json({ message: "weightKg must be a positive number" });
    }

    const trackingCode = await generateUniqueTrackingCode();
    const price = 1500 + parsedWeight * 500;

    const shipment = await prisma.shipment.create({
      data: {
        trackingCode,
        userId: req.user.id,
        senderName,
        senderPhone,
        pickupAddress,
        receiverName,
        receiverPhone,
        deliveryAddress,
        description,
        weightKg: parsedWeight,
        price,
        status: "Pending",
        logs: {
          create: {
            status: "Pending",
            location: pickupAddress,
            note: "Shipment created and awaiting pickup",
          },
        },
      },
      include: {
        logs: {
          orderBy: { createdAt: "desc" },
        },
      },
    });

    return res.status(201).json(shipment);
  } catch (error) {
    console.error("Create shipment error:", error);
    return res.status(500).json({ message: "Server error while creating shipment" });
  }
});

// 5. GET /api/shipments (Protected)
app.get("/api/shipments", protect, async (req, res) => {
  try {
    const whereClause = req.user.role === "admin" ? {} : { userId: req.user.id };

    const shipments = await prisma.shipment.findMany({
      where: whereClause,
      orderBy: { createdAt: "desc" },
      include: {
        logs: {
          orderBy: { createdAt: "desc" },
        },
      },
    });

    return res.json(shipments);
  } catch (error) {
    console.error("Get shipments error:", error);
    return res.status(500).json({ message: "Server error while fetching shipments" });
  }
});

// 6. PUT /api/shipments/:id/status (Protected + Admin Only)
app.put("/api/shipments/:id/status", protect, adminOnly, async (req, res) => {
  try {
    const shipmentId = Number(req.params.id);
    const { status, location, note } = req.body;

    if (Number.isNaN(shipmentId)) {
      return res.status(400).json({ message: "Invalid shipment ID" });
    }

    if (!status || !location) {
      return res.status(400).json({ message: "Status and location are required" });
    }

    const existing = await prisma.shipment.findUnique({
      where: { id: shipmentId },
      select: { id: true },
    });

    if (!existing) {
      return res.status(404).json({ message: "Shipment not found" });
    }

    const updatedShipment = await prisma.$transaction(async (tx) => {
      await tx.shipment.update({
        where: { id: shipmentId },
        data: { status },
      });

      await tx.trackingLog.create({
        data: {
          shipmentId,
          status,
          location,
          note: note || null,
        },
      });

      return tx.shipment.findUnique({
        where: { id: shipmentId },
        include: {
          logs: {
            orderBy: { createdAt: "desc" },
          },
        },
      });
    });

    return res.json(updatedShipment);
  } catch (error) {
    console.error("Update shipment status error:", error);
    return res.status(500).json({ message: "Server error while updating shipment status" });
  }
});

app.listen(PORT, () => {
  console.log(`Hermes Dispatch API running on port ${PORT}`);
});
