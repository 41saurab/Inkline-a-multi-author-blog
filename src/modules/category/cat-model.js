import mongoose from "mongoose";

const categorySchema = new mongoose.Schema(
	{
		name: {
			type: String,
			required: true,
			unique: true,
			maxlength: 255,
		},
		slug: {
			type: String,
			required: true,
			unique: true,
			maxlength: 255,
		},
		desc: {
			type: String,
			maxlength: 300,
			default: null,
		},
		postCount: {
			type: Number,
			default: 0,
		},
		createdBy: {
			type: mongoose.Schema.Types.ObjectId,
			ref: "User",
			default: null,
		},
	},
	{
		timestamps: true,
		autoCreate: true,
		autoIndex: true,
	},
);

export const categoryModel = mongoose.model("Category", categorySchema);
