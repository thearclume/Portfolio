import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config();

export async function adminLogin(req: Request, res: Response) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required.",
      });
    }

    const adminEmail = process.env.ADMIN_EMAIL?.toLowerCase();
    const passwordHash = process.env.ADMIN_PASSWORD_HASH;
    const jwtSecret = process.env.JWT_SECRET;

    if (!adminEmail || !passwordHash || !jwtSecret) {
      return res.status(500).json({
        success: false,
        message: "Authentication is not configured.",
      });
    }

    const validEmail = email.trim().toLowerCase() === adminEmail;
    const validPassword = await bcrypt.compare(password, passwordHash);

    if (!validEmail || !validPassword) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const token = jwt.sign(
      { email: adminEmail, role: "admin" },
      jwtSecret,
      { expiresIn: "8h" }
    );

    return res.json({
      success: true,
      message: "Admin login successful.",
      token,
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: "Unable to complete login.",
    });
  }
}