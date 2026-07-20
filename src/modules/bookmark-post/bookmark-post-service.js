import httpResponseCode from "../../constants/http-response-code.js";
import httpResponseMessage from "../../constants/http-response-message.js";
import { postModel } from "../post/post-model.js";
import { bookmarkPostModel } from "./bookmark-post-model.js";

class bookmarkPostService {
	toggleBookmark = async (postId, userId) => {
		try {
			const post = await postModel.findById(postId);
			if (!post) {
				throw {
					statusCode: httpResponseCode.NOT_FOUND,
					status: httpResponseMessage.notFound,
					message: "Post not found.",
				};
			}

			const existing = await bookmarkPostModel.findOne({ post: postId, user: userId });

			if (existing) {
				await bookmarkPostModel.deleteOne({ _id: existing._id });
				return { bookmarked: false };
			}

			await bookmarkPostModel.create({ post: postId, user: userId });
			return { bookmarked: true };
		} catch (exception) {
			if (exception.code === 11000) {
				throw {
					statusCode: httpResponseCode.CONFLICT,
					status: httpResponseMessage.conflict,
					message: "Bookmark action already in progress, please try again.",
				};
			}
			throw exception;
		}
	};

	getBookmarkStatus = async (postId, userId) => {
		try {
			const bookmark = await bookmarkPostModel.findOne({ post: postId, user: userId });
			return { bookmarked: !!bookmark };
		} catch (exception) {
			throw exception;
		}
	};

	getMyTotalBookmarks = async (userId) => {
		try {
			return await bookmarkPostModel.countDocuments({ user: userId });
		} catch (exception) {
			throw exception;
		}
	};

	getMyBookmarks = async (userId, query) => {
		try {
			const page = parseInt(query.page) || 1;
			const limit = parseInt(query.limit) || 10;
			const skip = (page - 1) * limit;

			const filter = { user: userId };

			const [bookmarks, total] = await Promise.all([
				bookmarkPostModel
					.find(filter)
					.populate({
						path: "post",
						select: "title slug desc coverImage status author category viewCount likeCount commentCount",
						populate: [
							{ path: "author", select: "username avatar" },
							{ path: "category", select: "name slug" },
						],
					})
					.sort({ created_at: -1 })
					.skip(skip)
					.limit(limit),
				bookmarkPostModel.countDocuments(filter),
			]);

			const validBookmarks = bookmarks.filter((b) => b.post !== null);

			return {
				bookmarks: validBookmarks,
				pagination: { total, page, limit, totalPages: Math.ceil(total / limit) },
			};
		} catch (exception) {
			throw exception;
		}
	};
}

export const bookmarkPostSvc = new bookmarkPostService();
