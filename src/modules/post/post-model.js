import mongoose from "mongoose";

const postSchema = new mongoose.Schema(
	{
		title: {
			type: String,
			required: true,
			maxlength: 200,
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

		content: {
			type: String,
			required: true,
		},

		category: {
			type: mongoose.Schema.Types.ObjectId,
			ref: "Category",
			required: true,
		},

		author: {
			type: mongoose.Schema.Types.ObjectId,
			ref: "User",
			required: true,
		},

		status: {
			type: String,
			maxlength: 20,
			default: "draft",
		},

		coverImage: {
			type: String,
			default: null,
		},

		images: {
			type: [String],
			default: [],
		},

		publishedAt: {
			type: Date,
			default: null,
		},

		viewCount: {
			type: Number,
			default: 0,
		},

		likeCount: {
			type: Number,
			default: 0,
		},

		commentCount: {
			type: Number,
			default: 0,
		},
	},
	{
		timestamps: true,
		autoCreate: true,
		autoIndex: true,
	},
);

export const postModel = mongoose.model("Post", postSchema);
