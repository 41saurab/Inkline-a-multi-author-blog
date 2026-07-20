import httpResponseMessage from "../../constants/http-response-message.js";
import { likeSvc } from "./like-service.js";

class likeController {
	togglePostLike = async (req, res, next) => {
		try {
			const { postId } = req.params;
			const result = await likeSvc.togglePostLike(postId, req.loggedInUser._id);
			res.json({
				status: httpResponseMessage.like.toggleSuccess,
				message: result.liked ? "Post liked" : "Post unliked",
				data: result,
			});
		} catch (exception) {
			next(exception);
		}
	};

	getPostLikeStatus = async (req, res, next) => {
		try {
			const { postId } = req.params;
			const result = await likeSvc.getPostLikeStatus(postId, req.loggedInUser._id);
			const totalLikes = await likeSvc.getPostTotalLikes(postId);
			res.json({
				status: httpResponseMessage.like.fetchSuccess,
				message: "Like status fetched",
				data: result,
				totalLikes: totalLikes,
			});
		} catch (exception) {
			next(exception);
		}
	};

	toggleCommentLike = async (req, res, next) => {
		try {
			const { commentId } = req.params;
			const result = await likeSvc.toggleCommentLike(commentId, req.loggedInUser._id);
			res.json({
				status: httpResponseMessage.like.toggleSuccess,
				message: result.liked ? "Comment liked" : "Comment unliked",
				data: result,
			});
		} catch (exception) {
			next(exception);
		}
	};

	getCommentLikeStatus = async (req, res, next) => {
		try {
			const { commentId } = req.params;
			const result = await likeSvc.getCommentLikeStatus(commentId, req.loggedInUser._id);
			const totalLikes = await likeSvc.getCommentTotalLikes(commentId);
			res.json({
				status: httpResponseMessage.like.fetchSuccess,
				message: "Like status fetched",
				data: result,
				totalLikes: totalLikes,
			});
		} catch (exception) {
			next(exception);
		}
	};
}

export const likeCtrl = new likeController();
