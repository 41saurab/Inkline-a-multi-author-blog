import { commentLikeModel, postLikeModel } from "./like-model.js";
import { postModel } from "../post/post-model.js";
import httpResponseCode from "../../constants/http-response-code.js";
import httpResponseMessage from "../../constants/http-response-message.js";
import { commentModel } from "../comment/comment-model.js";

class LikeService {
	togglePostLike = async (postId, userId) => {
		try {
			const post = await postModel.findById(postId);
			if (!post) {
				throw {
					statusCode: httpResponseCode.NOT_FOUND,
					status: httpResponseMessage.notFound,
					message: "Post not found.",
				};
			}

			const existingLike = await postLikeModel.findOne({ post: postId, user: userId });

			if (existingLike) {
				await postLikeModel.deleteOne({ _id: existingLike._id });
				await postModel.findByIdAndUpdate(postId, { $inc: { likeCount: -1 } });
				return { liked: false };
			}

			await postLikeModel.create({ post: postId, user: userId });
			await postModel.findByIdAndUpdate(postId, { $inc: { likeCount: 1 } });
			return { liked: true };
		} catch (exception) {
			if (exception.code === 11000) {
				throw {
					statusCode: httpResponseCode.CONFLICT,
					status: httpResponseMessage.conflict,
					message: "Like action already in progress, please try again.",
				};
			}
			throw exception;
		}
	};

	getPostLikeStatus = async (postId, userId) => {
		try {
			const like = await postLikeModel.findOne({ post: postId, user: userId });
			return { liked: !!like };
		} catch (exception) {
			throw exception;
		}
	};

	getPostTotalLikes = async (postId) => {
		try {
			const post = await postModel.findById(postId);
			return post.likeCount;
		} catch (exception) {
			throw exception;
		}
	};

	toggleCommentLike = async (commentId, userId) => {
		try {
			const comment = await commentModel.findById(commentId);
			if (!comment) {
				throw {
					statusCode: httpResponseCode.NOT_FOUND,
					status: httpResponseMessage.notFound,
					message: "Comment not found.",
				};
			}

			const existingLike = await commentLikeModel.findOne({ comment: commentId, user: userId });

			if (existingLike) {
				await commentLikeModel.deleteOne({ _id: existingLike._id });
				await commentModel.findByIdAndUpdate(commentId, { $inc: { likeCount: -1 } });
				return { liked: false };
			}

			await commentLikeModel.create({ comment: commentId, user: userId });
			await commentModel.findByIdAndUpdate(commentId, { $inc: { likeCount: 1 } });
			return { liked: true };
		} catch (exception) {
			if (exception.code === 11000) {
				throw {
					statusCode: httpResponseCode.CONFLICT,
					status: httpResponseMessage.conflict,
					message: "Like action already in progress, please try again.",
				};
			}
			throw exception;
		}
	};

	getCommentLikeStatus = async (commentId, userId) => {
		try {
			const like = await commentLikeModel.findOne({ comment: commentId, user: userId });
			return { liked: !!like };
		} catch (exception) {
			throw exception;
		}
	};

	getCommentTotalLikes = async (commentId) => {
		try {
			const comment = await commentModel.findById(commentId);
			return comment.likeCount;
		} catch (exception) {
			throw exception;
		}
	};
}

export const likeSvc = new LikeService();
