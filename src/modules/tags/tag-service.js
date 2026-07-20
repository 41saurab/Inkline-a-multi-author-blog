import httpResponseCode from "../../constants/http-response-code.js";
import httpResponseMessage from "../../constants/http-response-message.js";
import { postModel } from "../post/post-model.js";
import { postTagModel, tagModel } from "./tag-model.js";
import slugify from "slugify";

class tagService {
	findOrCreateTag = async (name) => {
		const trimmedName = name.trim();
		const slug = slugify(trimmedName, { lower: true, strict: true });

		let tag = await tagModel.findOne({ $or: [{ name: trimmedName }, { slug }] });
		if (!tag) {
			tag = await tagModel.create({ name: trimmedName, slug });
		}
		return tag;
	};

	createTag = async (name) => {
		try {
			const existing = await this.findOrCreateTag(name);
			return existing;
		} catch (exception) {
			throw exception;
		}
	};

	getAllTags = async (query) => {
		try {
			const page = parseInt(query.page) || 1;
			const limit = parseInt(query.limit) || 50;
			const skip = (page - 1) * limit;

			const filter = {};
			if (query.search) {
				filter.name = { $regex: query.search, $options: "i" };
			}

			const [tags, total] = await Promise.all([tagModel.find(filter).sort({ postCount: -1, name: 1 }).skip(skip).limit(limit), tagModel.countDocuments(filter)]);

			return { tags, pagination: { total, page, limit, totalPages: Math.ceil(total / limit) } };
		} catch (exception) {
			throw exception;
		}
	};

	getTagsForPost = async (postId) => {
		try {
			const postTags = await postTagModel.find({ post: postId }).populate("tag", "name slug postCount");
			return postTags.map((pt) => pt.tag);
		} catch (exception) {
			throw exception;
		}
	};

	getPostsByTagSlug = async (tagSlug, query) => {
		try {
			const tag = await tagModel.findOne({ slug: tagSlug });
			if (!tag) {
				throw {
					statusCode: httpResponseCode.NOT_FOUND,
					status: httpResponseMessage.notFound,
					message: "Tag not found.",
				};
			}

			const page = parseInt(query.page) || 1;
			const limit = parseInt(query.limit) || 10;
			const skip = (page - 1) * limit;

			const postTags = await postTagModel
				.find({ tag: tag._id })
				.populate({
					path: "post",
					match: { status: "published" },
					populate: [
						{ path: "author", select: "username avatar" },
						{ path: "category", select: "name slug" },
					],
				})
				.skip(skip)
				.limit(limit);

			const posts = postTags.map((pt) => pt.post).filter((post) => post !== null);
			const total = await postTagModel.countDocuments({ tag: tag._id });

			return { tag, posts, pagination: { total, page, limit, totalPages: Math.ceil(total / limit) } };
		} catch (exception) {
			throw exception;
		}
	};

	setPostTags = async (postId, tagNames, loggedInUser) => {
		try {
			const post = await postModel.findById(postId);
			if (!post) {
				throw {
					statusCode: httpResponseCode.NOT_FOUND,
					status: httpResponseMessage.notFound,
					message: "Post not found.",
				};
			}

			if (String(post.author) !== String(loggedInUser._id) && loggedInUser.role !== "admin") {
				throw {
					statusCode: httpResponseCode.FORBIDDEN,
					status: httpResponseMessage.forbidden,
					message: "You are not allowed to modify tags on this post.",
				};
			}

			const uniqueNames = [...new Set(tagNames.map((n) => n.trim()).filter(Boolean))];

			const resolvedTags = await Promise.all(uniqueNames.map((name) => this.findOrCreateTag(name)));
			const newTagIds = resolvedTags.map((t) => String(t._id));

			const currentPostTags = await postTagModel.find({ post: postId });
			const currentTagIds = currentPostTags.map((pt) => String(pt.tag));

			const idsToAdd = newTagIds.filter((id) => !currentTagIds.includes(id));
			const idsToRemove = currentTagIds.filter((id) => !newTagIds.includes(id));

			if (idsToAdd.length) {
				await postTagModel.insertMany(idsToAdd.map((tagId) => ({ post: postId, tag: tagId })));
				await tagModel.updateMany({ _id: { $in: idsToAdd } }, { $inc: { postCount: 1 } });
			}

			if (idsToRemove.length) {
				await postTagModel.deleteMany({ post: postId, tag: { $in: idsToRemove } });
				await tagModel.updateMany({ _id: { $in: idsToRemove } }, { $inc: { postCount: -1 } });
			}

			return await this.getTagsForPost(postId);
		} catch (exception) {
			throw exception;
		}
	};
}

export const tagSvc = new tagService();
