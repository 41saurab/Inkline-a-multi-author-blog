import mongoose from "mongoose";

const viewHistorySchema = new mongoose.Schema(
	{
		post: {
			type: mongoose.Schema.Types.ObjectId,
			ref: "Post",
			required: true,
		},
		user: {
			type: mongoose.Schema.Types.ObjectId,
			ref: "User",
			default: null,
		},
		ipAddress: {
			type: String,
			maxlength: 255,
			default: null,
		},
		userAgent: {
			type: String,
			maxlength: 255,
			default: null,
		},
		viewedAt: {
			type: Date,
			default: Date.now,
		},
	},
	{
		timestamps: true,
		autoCreate: true,
		autoIndex: true,
	},
);

export const viewHistoryModel = mongoose.model("ViewHistory", viewHistorySchema);
