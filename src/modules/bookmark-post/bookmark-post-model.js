import mongoose from "mongoose";

const bookmarkPostSchema = new mongoose.Schema(
	{
		user: {
			type: mongoose.Schema.Types.ObjectId,
			ref: "User",
			required: true,
		},
		post: {
			type: mongoose.Schema.Types.ObjectId,
			ref: "Post",
			required: true,
		},
	},
	{
		timestamps: true,
		autoCreate: true,
		autoIndex: true,
	},
);

export const bookmarkPostModel = mongoose.model("BookmarkPost", bookmarkPostSchema);
