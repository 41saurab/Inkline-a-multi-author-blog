import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import { userModel } from "../modules/user/user-model.js";

dotenv.config({ quiet: true });

async function seedAdmin() {
	try {
		await mongoose.connect(process.env.MONGODB_URL);

		const existingAdmin = await userModel.findOne({ email: process.env.ADMIN_EMAIL });

		if (existingAdmin) {
			if (existingAdmin.role !== "admin") {
				existingAdmin.role = "admin";
				await existingAdmin.save();
			} else {
				console.log(`Admin already exists: ${existingAdmin.email}`);
			}
			return;
		}

		const salt = await bcrypt.genSalt(10);
		const hashedPassword = await bcrypt.hash(process.env.ADMIN_PASSWORD, salt);

		const admin = await userModel.create({
			username: process.env.ADMIN_USERNAME,
			email: process.env.ADMIN_EMAIL,
			password: hashedPassword,
			role: "admin",
			bio: "Admin user for the application",
		});

		console.log(`Admin user created: ${admin.email}`);
		console.log({
			email: process.env.ADMIN_EMAIL,
			role: "admin",
		});
	} catch (error) {
		console.error("Error seeding admin:", error);
		process.exit(1);
	} finally {
		await mongoose.disconnect();
		console.log("Disconnected from MongoDB");
	}
}

seedAdmin();
