import { commentModel } from "./comment-model.js";
import { postModel } from "../post/post-model.js";
import httpResponseCode from "../../constants/http-response-code.js";
import httpResponseMessage from "../../constants/http-response-message.js";

class CommentService {
	createComment = async (data, authorId) => {
		try {
			const post = await postModel.findById(data.post);
			if (!post) {
				throw {
					statusCode: httpResponseCode.NOT_FOUND,
					status: httpResponseMessage.notFound,
					message: "Post not found.",
				};
			}

			if (data.parentComment) {
				const parent = await commentModel.findById(data.parentComment);
				if (!parent) {
					throw {
						statusCode: httpResponseCode.NOT_FOUND,
						status: httpResponseMessage.notFound,
						message: "Parent comment not found.",
					};
				}
				if (String(parent.post) !== String(data.post)) {
					throw {
						statusCode: httpResponseCode.BAD_REQUEST,
						status: httpResponseMessage.validationFailed,
						message: "Parent comment does not belong to this post.",
					};
				}
			}

			const comment = await commentModel.create({
				post: data.post,
				author: authorId,
				content: data.content,
				parentComment: data.parentComment || null,
			});

			await postModel.findByIdAndUpdate(data.post, { $inc: { commentCount: 1 } });

			return await comment.populate("author", "username avatar");
		} catch (exception) {
			throw exception;
		}
	};

	getCommentsByPost = async (postId, query) => {
		try {
			const page = parseInt(query.page) || 1;
			const limit = parseInt(query.limit) || 20;
			const skip = (page - 1) * limit;

			const filter = { post: postId, parentComment: null };

			const [topLevelComments, total] = await Promise.all([commentModel.find(filter).populate("author", "username avatar").sort({ created_at: -1 }).skip(skip).limit(limit), commentModel.countDocuments(filter)]);

			const allReplies = await commentModel
				.find({ post: postId, parentComment: { $ne: null } })
				.populate("author", "username avatar")
				.sort({ created_at: 1 });

			const repliesByParent = {};
			allReplies.forEach((reply) => {
				const key = String(reply.parentComment);
				if (!repliesByParent[key]) repliesByParent[key] = [];
				repliesByParent[key].push(reply);
			});

			const attachReplies = (comment) => ({
				...comment.toObject(),
				replies: (repliesByParent[String(comment._id)] || []).map(attachReplies),
			});

			const commentsWithReplies = topLevelComments.map(attachReplies);

			return {
				comments: commentsWithReplies,
				pagination: { total, page, limit, totalPages: Math.ceil(total / limit) },
			};
		} catch (exception) {
			throw exception;
		}
	};

	getCommentById = async (id) => {
		try {
			const comment = await commentModel.findById(id);
			if (!comment) {
				throw {
					statusCode: httpResponseCode.NOT_FOUND,
					status: httpResponseMessage.notFound,
					message: "Comment not found.",
				};
			}
			return comment;
		} catch (exception) {
			throw exception;
		}
	};

	updateComment = async (commentId, content, loggedInUser) => {
		try {
			const comment = await this.getCommentById(commentId);

			if (String(comment.author) !== String(loggedInUser._id)) {
				throw {
					statusCode: httpResponseCode.FORBIDDEN,
					status: httpResponseMessage.forbidden,
					message: "You are not allowed to edit this comment.",
				};
			}

			comment.content = content;
			comment.isEdited = true;
			await comment.save();

			return await comment.populate("author", "username avatar");
		} catch (exception) {
			throw exception;
		}
	};

	deleteComment = async (commentId, loggedInUser) => {
		try {
			const comment = await this.getCommentById(commentId);

			if (String(comment.author) !== String(loggedInUser._id)) {
				throw {
					statusCode: httpResponseCode.FORBIDDEN,
					status: httpResponseMessage.forbidden,
					message: "You are not allowed to delete this comment.",
				};
			}

			const idsToDelete = [commentId];
			let frontier = [commentId];

			while (frontier.length > 0) {
				const children = await commentModel.find({ parentComment: { $in: frontier } }, { _id: 1 });
				const childIds = children.map((c) => String(c._id));
				if (childIds.length === 0) break;
				idsToDelete.push(...childIds);
				frontier = childIds;
			}

			await commentModel.deleteMany({ _id: { $in: idsToDelete } });
			await postModel.findByIdAndUpdate(comment.post, { $inc: { commentCount: -idsToDelete.length } });

			return { deleted: true, deletedCount: idsToDelete.length };
		} catch (exception) {
			throw exception;
		}
	};
}

export const commentSvc = new CommentService();
