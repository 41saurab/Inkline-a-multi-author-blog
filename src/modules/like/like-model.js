import mongoose from "mongoose";

const postLikeSchema = new mongoose.Schema(
	{
		post: {
			type: mongoose.Schema.Types.ObjectId,
			ref: "Post",
			required: true,
		},
		user: {
			type: mongoose.Schema.Types.ObjectId,
			ref: "User",
			required: true,
		},
	},
	{
		timestamps: {
			createdAt: "created_at",
			updatedAt: "updated_at",
		},
	},
);

postLikeSchema.index({ post: 1, user: 1 }, { unique: true, name: "post_user_unique" });

export const postLikeModel = mongoose.model("PostLike", postLikeSchema);

//******************* COMMENT LIKE SCHEMA ****************************//

const commentLikeSchema = new mongoose.Schema(
	{
		comment: {
			type: mongoose.Schema.Types.ObjectId,
			ref: "Comment",
			required: true,
		},
		user: {
			type: mongoose.Schema.Types.ObjectId,
			ref: "User",
			required: true,
		},
	},
	{ timestamps: { createdAt: "created_at", updatedAt: "updated_at" } },
);

commentLikeSchema.index({ comment: 1, user: 1 }, { unique: true, name: "comment_user_unique" });

export const commentLikeModel = mongoose.model("CommentLike", commentLikeSchema);
