import { viewHistoryModel } from "./view-history-model.js";
import { postModel } from "../post/post-model.js";

const DEDUP_WINDOW_HOURS = 24;

class viewHistoryService {
	recordView = async (postId, { userId = null, ipAddress = null, userAgent = null }) => {
		try {
			const windowStart = new Date(Date.now() - DEDUP_WINDOW_HOURS * 60 * 60 * 1000);

			const dedupFilter = { post: postId, viewedAt: { $gte: windowStart } };

			if (userId) {
				dedupFilter.user = userId;
			} else {
				dedupFilter.ipAddress = ipAddress;
			}

			const recentView = await viewHistoryModel.findOne(dedupFilter);

			if (recentView) {
				return { counted: false };
			}

			await viewHistoryModel.create({
				post: postId,
				user: userId,
				ipAddress,
				userAgent,
				viewedAt: new Date(),
			});

			await postModel.findByIdAndUpdate(postId, { $inc: { viewCount: 1 } });

			return { counted: true };
		} catch (exception) {
			console.error("Failed to record view:", exception.message);
			return { counted: false, error: true };
		}
	};

	getViewHistoryForPost = async (postId, query) => {
		try {
			const page = parseInt(query.page) || 1;
			const limit = parseInt(query.limit) || 50;
			const skip = (page - 1) * limit;

			const [views, total] = await Promise.all([viewHistoryModel.find({ post: postId }).populate("user", "username avatar").sort({ viewedAt: -1 }).skip(skip).limit(limit), viewHistoryModel.countDocuments({ post: postId })]);

			return {
				views,
				pagination: { total, page, limit, totalPages: Math.ceil(total / limit) },
			};
		} catch (exception) {
			throw exception;
		}
	};

	getPostTotalViews = async (postId) => {
		try {
			return await viewHistoryModel.countDocuments({ post: postId });
		} catch (exception) {
			throw exception;
		}
	};
}

export const viewHistorySvc = new viewHistoryService();
