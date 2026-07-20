import mongoose from "mongoose";

const commentSchema = new mongoose.Schema(
	{
		post: {
			type: mongoose.Schema.Types.ObjectId,
			ref: "Post",
			required: true,
		},
		author: {
			type: mongoose.Schema.Types.ObjectId,
			ref: "User",
			required: true,
		},
		content: {
			type: String,
			required: true,
			maxlength: 2000,
		},
		parentComment: {
			type: mongoose.Schema.Types.ObjectId,
			ref: "Comment",
			default: null,
		},
		likeCount: {
			type: Number,
			default: 0,
		},
		status: {
			type: String,
			maxlength: 20,
			default: "approved",
		},
		isEdited: {
			type: Boolean,
			default: false,
		},
	},
	{
		timestamps: true,
		autoCreate: true,
		autoIndex: true,
	},
);

commentSchema.index({ post: 1 }, { name: "post_idx" });
commentSchema.index({ parentComment: 1 }, { name: "parent_comment_idx" });

export const commentModel = mongoose.model("Comment", commentSchema);
