import httpResponseMessage from "../../constants/http-response-message.js";
import { commentSvc } from "./comment-service.js";

class commentController {
	createComment = async (req, res, next) => {
		try {
			const comment = await commentSvc.createComment(req.body, req.loggedInUser._id);
			res.status(201).json({
				status: httpResponseMessage.comment.createSuccess,
				message: "Comment posted successfully",
				data: comment,
			});
		} catch (exception) {
			next(exception);
		}
	};

	getCommentsByPost = async (req, res, next) => {
		try {
			const { postId } = req.params;
			const result = await commentSvc.getCommentsByPost(postId, req.query);
			res.json({
				status: httpResponseMessage.comment.fetchSuccess,
				message: "Comments fetched successfully",
				data: result.comments,
				options: { pagination: result.pagination },
			});
		} catch (exception) {
			next(exception);
		}
	};

	updateComment = async (req, res, next) => {
		try {
			const { commentId } = req.params;
			const comment = await commentSvc.updateComment(commentId, req.body.content, req.loggedInUser);
			res.json({
				status: httpResponseMessage.comment.updateSuccess,
				message: "Comment updated successfully",
				data: comment,
			});
		} catch (exception) {
			next(exception);
		}
	};

	deleteComment = async (req, res, next) => {
		try {
			const { commentId } = req.params;
			const result = await commentSvc.deleteComment(commentId, req.loggedInUser);
			res.json({
				status: httpResponseMessage.comment.deleteSuccess,
				message: "Comment deleted successfully",
				data: result,
			});
		} catch (exception) {
			next(exception);
		}
	};
}

export const commentCtrl = new commentController();
