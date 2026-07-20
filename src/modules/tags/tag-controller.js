import httpResponseMessage from "../../constants/http-response-message.js";
import { tagSvc } from "./tag-service.js";

class tagController {
	createTag = async (req, res, next) => {
		try {
			const tag = await tagSvc.createTag(req.body.name);
			res.status(201).json({
				status: httpResponseMessage.tag.createSuccess,
				message: "Tag created successfully",
				data: tag,
			});
		} catch (exception) {
			next(exception);
		}
	};

	getAllTags = async (req, res, next) => {
		try {
			const result = await tagSvc.getAllTags(req.query);
			res.json({
				status: httpResponseMessage.tag.fetchSuccess,
				message: "Tags fetched successfully",
				data: result.tags,
				options: { pagination: result.pagination },
			});
		} catch (exception) {
			next(exception);
		}
	};

	getTagsForPost = async (req, res, next) => {
		try {
			const { postId } = req.params;
			const tags = await tagSvc.getTagsForPost(postId);
			res.json({
				status: httpResponseMessage.tag.fetchSuccess,
				message: "Post tags fetched successfully",
				data: tags,
			});
		} catch (exception) {
			next(exception);
		}
	};

	getPostsByTagSlug = async (req, res, next) => {
		try {
			const { slug } = req.params;
			const result = await tagSvc.getPostsByTagSlug(slug, req.query);
			res.json({
				status: httpResponseMessage.tag.fetchSuccess,
				message: "Posts fetched successfully",
				data: { tag: result.tag, posts: result.posts },
				options: { pagination: result.pagination },
			});
		} catch (exception) {
			next(exception);
		}
	};

	setPostTags = async (req, res, next) => {
		try {
			const { postId } = req.params;
			const tags = await tagSvc.setPostTags(postId, req.body.tags, req.loggedInUser);
			res.json({
				status: httpResponseMessage.tag.updateSuccess,
				message: "Post tags updated successfully",
				data: tags,
			});
		} catch (exception) {
			next(exception);
		}
	};
}

export const tagCtrl = new tagController();
