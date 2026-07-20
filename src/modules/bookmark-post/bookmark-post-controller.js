import httpResponseMessage from "../../constants/http-response-message.js";
import { bookmarkPostSvc } from "./bookmark-post-service.js";

class bookmarkPostController {
	toggleBookmark = async (req, res, next) => {
		try {
			const { postId } = req.params;
			const result = await bookmarkPostSvc.toggleBookmark(postId, req.loggedInUser._id);
			res.json({
				status: httpResponseMessage.bookmark.toggleSuccess,
				message: result.bookmarked ? "Post bookmarked" : "Bookmark removed",
				data: result,
			});
		} catch (exception) {
			next(exception);
		}
	};

	getBookmarkStatus = async (req, res, next) => {
		try {
			const { postId } = req.params;
			const result = await bookmarkPostSvc.getBookmarkStatus(postId, req.loggedInUser._id);
			res.json({
				status: httpResponseMessage.bookmark.fetchSuccess,
				message: "Bookmark status fetched",
				data: result,
			});
		} catch (exception) {
			next(exception);
		}
	};

	getMyBookmarks = async (req, res, next) => {
		try {
			const result = await bookmarkPostSvc.getMyBookmarks(req.loggedInUser._id, req.query);
			const totalBookmarks = await bookmarkPostSvc.getMyTotalBookmarks(req.loggedInUser._id);

			res.json({
				status: httpResponseMessage.bookmark.fetchSuccess,
				message: "Bookmarks fetched successfully",
				data: result.bookmarks,
				totalBookmarks: totalBookmarks,
				options: { pagination: result.pagination },
			});
		} catch (exception) {
			next(exception);
		}
	};
}

export const bookmarkPostCtrl = new bookmarkPostController();
