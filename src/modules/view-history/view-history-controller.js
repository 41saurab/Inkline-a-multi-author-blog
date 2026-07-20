import httpResponseCode from "../../constants/http-response-code.js";
import httpResponseMessage from "../../constants/http-response-message.js";
import { postModel } from "../post/post-model.js";
import { viewHistorySvc } from "./view-history-service.js";

class viewHistoryController {
	getViewHistoryForPost = async (req, res, next) => {
		try {
			const { postId } = req.params;

			const post = await postModel.findById(postId);
			if (!post) {
				throw {
					statusCode: httpResponseCode.NOT_FOUND,
					status: httpResponseMessage.notFound,
					message: "Post not found.",
				};
			}

			if (String(post.author) !== String(req.loggedInUser._id) && req.loggedInUser.role !== "admin") {
				throw {
					statusCode: httpResponseCode.FORBIDDEN,
					status: httpResponseMessage.forbidden,
					message: "You are not allowed to view this post's analytics.",
				};
			}

			const result = await viewHistorySvc.getViewHistoryForPost(postId, req.query);
			const viewCount = await viewHistorySvc.getPostTotalViews(postId);
			res.json({
				status: httpResponseMessage.viewHistory.fetchSuccess,
				message: "View history fetched successfully",
				data: result.views,
				viewCount: viewCount,
				options: { pagination: result.pagination },
			});
		} catch (exception) {
			next(exception);
		}
	};
}

export const viewHistoryCtrl = new viewHistoryController();
