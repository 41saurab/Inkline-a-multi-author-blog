import mongoose from "mongoose";

const tagSchema = new mongoose.Schema(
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
		postCount: {
			type: Number,
			default: 0,
		},
	},
	{
		timestamps: {
			createdAt: "created_at",
			updatedAt: "updated_at",
		},
	},
);

export const tagModel = mongoose.model("Tag", tagSchema);

const postTagSchema = new mongoose.Schema(
	{
		post: {
			type: mongoose.Schema.Types.ObjectId,
			ref: "Post",
			required: true,
		},
		tag: {
			type: mongoose.Schema.Types.ObjectId,
			ref: "Tag",
			required: true,
		},
	},
	{ timestamps: false },
);

export const postTagModel = mongoose.model("PostTag", postTagSchema);
