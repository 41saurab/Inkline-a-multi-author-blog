import httpResponseMessage from "../../constants/http-response-message.js";
import { viewHistorySvc } from "../view-history/view-history-service.js";
import { postSvc } from "./post-service.js";

class postController {
	createPost = async (req, res, next) => {
		try {
			const coverImageFile = req.files?.coverImage?.[0] || null;
			const contentImageFiles = req.files?.contentImages || [];

			const post = await postSvc.createPost(req.body, req.loggedInUser._id, coverImageFile, contentImageFiles);
			res.status(201).json({
				status: httpResponseMessage.post.createSuccess,
				message: "Post created successfully",
				data: post,
			});
		} catch (exception) {
			next(exception);
		}
	};


	getPublicPosts = async (req, res, next) => {
		try {
			const page = Number(req.query.page) || 1;
			const limit = Number(req.query.limit) || 10;
			const category = req.query.category || null;
			const author = req.query.author || null;
			const keyword = req.query.keyword || null;
			const sort = req.query.sort || "latest";

			const result = await postSvc.listPublicPosts({ page, limit, category, author, keyword, sort });

			res.json({
				status: httpResponseMessage.post.fetchSuccess,
				message: "Posts fetched successfully",
				data: result.posts,
				options: { pagination: result.pagination },
			});
		} catch (exception) {
			next(exception);
		}
	};

	getMyPosts = async (req, res, next) => {
		try {
			const page = req.query.page || 1;
			const limit = req.query.limit || 10;
			const skip = (page - 1) * limit;

			const keyword = req.query.keyword || "";

			let filter = {
				author: req.loggedInUser._id,
			};

			if (req.query.status) {
				filter.status = req.query.status;
			}

			if (keyword) {
				filter.$or = [
					{
						title: new RegExp(keyword, "i"),
					},
					{
						desc: new RegExp(keyword, "i"),
					},
				];
			}

			const result = await postSvc.getPosts({ limit, skip, filter });
			const totalCount = await postSvc.countPosts(filter);

			res.json({
				status: httpResponseMessage.post.fetchSuccess,
				message: "Your posts fetched successfully",
				data: result,
				options: {
					page: page,
					limit: limit,
					totalCount: totalCount,
					totalPages: Math.ceil(totalCount / limit),
				},
			});
		} catch (exception) {
			next(exception);
		}
	};

	updatePost = async (req, res, next) => {
		try {
			const existingPost = await postSvc.getSinglePostById(req.params.postId);
			postSvc.assertOwnerOrAdmin(existingPost, req.loggedInUser);
			const data = await postSvc.transformUpdatePost(req, existingPost);
			const updatedPost = await postSvc.updatePost(req.params.postId, data, req.loggedInUser);

			res.json({
				status: httpResponseMessage.success,
				message: "Post updated successfully",
				data: updatedPost,
				options: null,
			});
		} catch (exception) {
			next(exception);
		}
	};

	deletePost = async (req, res, next) => {
		try {
			const postId = await postSvc.deletePostById(req.params.postId, req.loggedInUser);

			res.json({
				status: httpResponseMessage.success,
				message: "Post deleted successfully",
				data: postId,
				options: null,
			});
		} catch (exception) {
			next(exception);
		}
	};

	getPostById = async (req, res, next) => {
		try {
			const postId = await postSvc.getSinglePostById(req.params.postId);

			res.json({
				status: httpResponseMessage.success,
				message: "Post fetched successfully",
				data: postId,
				options: null,
			});
		} catch (exception) {
			next(exception);
		}
	};

	getPostBySlug = async (req, res, next) => {
		try {
			const { slug } = req.params;
			const post = await postSvc.getPostBySlug(slug, req.loggedInUser || null);

			viewHistorySvc.recordView(post._id, {
				userId: req.loggedInUser?._id || null,
				ipAddress: req.ip,
				userAgent: req.headers["user-agent"] || null,
			});

			res.json({
				status: httpResponseMessage.post.fetchSuccess,
				message: "Post fetched successfully",
				data: post,
			});
		} catch (exception) {
			next(exception);
		}
	};
}

export const postCtrl = new postController();
