import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";

import User from "../models/User.js";

dotenv.config();

const ADMIN_EMAIL = process.env.ADMIN_EMAIL;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;

const createAdmin = async () => {
    try {
        if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
            throw new Error(
                "ADMIN_EMAIL and ADMIN_PASSWORD are required in .env"
            );
        }

        await mongoose.connect(process.env.MONGO_URI);

        console.log("MongoDB connected");

        const existingAdmin = await User.findOne({
            email: ADMIN_EMAIL.toLowerCase(),
        });

        if (existingAdmin) {
            console.log("Admin account already exists.");

            // Make sure this account remains admin
            if (existingAdmin.role !== "admin") {
                existingAdmin.role = "admin";
                await existingAdmin.save();

                console.log("Existing account converted to admin.");
            }

            await mongoose.disconnect();
            return;
        }

        const hashedPassword = await bcrypt.hash(
            ADMIN_PASSWORD,
            12
        );

        const admin = await User.create({
            name: "Child Care Bridge Admin",
            email: ADMIN_EMAIL.toLowerCase(),
            password: hashedPassword,
            phone: "",
            role: "admin",
            language: "en",
            isActive: true,
            verificationStatus: "verified",
        });

        console.log("--------------------------------");
        console.log("ADMIN ACCOUNT CREATED");
        console.log("--------------------------------");
        console.log("Email:", admin.email);
        console.log("Role:", admin.role);
        console.log("--------------------------------");

        await mongoose.disconnect();

    } catch (error) {
        console.error("Admin creation failed:");
        console.error(error.message);

        process.exit(1);
    }
};

createAdmin();