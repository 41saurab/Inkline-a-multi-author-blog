import httpResponseCode from "../../constants/http-response-code.js";
import httpResponseMessage from "../../constants/http-response-message.js";
import FileUploadService from "../../services/cloudinary-service.js";
import { categoryModel } from "../category/cat-model.js";
import { postModel } from "./post-model.js";
import slugify from "slugify";
import mongoose from "mongoose";

const AUTHOR_FIELDS = "username avatar bio";
const CATEGORY_FIELDS = "name slug";

class postService {
	generateUniqueSlug = async (title) => {
		const baseSlug = slugify(title, { lower: true, strict: true });
		let slug = baseSlug;
		let counter = 1;

		while (await postModel.findOne({ slug })) {
			slug = `${baseSlug}-${counter}`;
			counter++;
		}

		return slug;
	};

	createPost = async (data, authorId, coverImageFile, contentImageFiles) => {
		try {
			const category = await categoryModel.findById(data.category);
			if (!category) {
				throw {
					statusCode: httpResponseCode.BAD_REQUEST,
					status: httpResponseMessage.validationFailed,
					message: "Selected category does not exist.",
				};
			}

			const slug = await this.generateUniqueSlug(data.title);
			const status = data.status || "draft";

			const coverImage = coverImageFile ? await FileUploadService.uploadFile(coverImageFile.path, "uploads") : null;
			const images = await Promise.all((contentImageFiles || []).map((file) => FileUploadService.uploadFile(file.path, "uploads")));

			const post = await postModel.create({
				title: data.title,
				slug,
				desc: data.desc || null,
				content: data.content,
				category: data.category,
				author: authorId,
				coverImage,
				images,
				status,
				publishedAt: status === "published" ? new Date() : null,
			});

			await categoryModel.findByIdAndUpdate(data.category, { $inc: { postCount: 1 } });

			return post;
		} catch (exception) {
			throw exception;
		}
	};

	getPosts = async ({ limit = 10, skip = 0, filter = {}, sort = { createdAt: -1 } }) => {
		try {
			const data = await postModel.find(filter).populate("author", AUTHOR_FIELDS).populate("category", CATEGORY_FIELDS).limit(limit).skip(skip).sort(sort);
			return data;
		} catch (exception) {
			throw exception;
		}
	};

	countPosts = async (filter) => {
		try {
			const totalCount = await postModel.countDocuments(filter);
			return totalCount;
		} catch (exception) {
			throw exception;
		}
	};

	listPublicPosts = async ({ page = 1, limit = 10, category = null, author = null, keyword = null, sort = "latest" }) => {
		try {
			const filter = { status: "published" };

			if (category) {
				const orClauses = [{ slug: category }];
				if (mongoose.isValidObjectId(category)) orClauses.push({ _id: category });
				const categoryDoc = await categoryModel.findOne({ $or: orClauses });
				if (categoryDoc) filter.category = categoryDoc._id;
			}

			if (author) {
				filter.author = author;
			}

			if (keyword) {
				filter.$or = [{ title: new RegExp(keyword, "i") }, { desc: new RegExp(keyword, "i") }];
			}

			const sortMap = {
				latest: { publishedAt: -1 },
				popular: { viewCount: -1 },
				mostLiked: { likeCount: -1 },
			};

			const skip = (page - 1) * limit;

			const [posts, total] = await Promise.all([this.getPosts({ limit, skip, filter, sort: sortMap[sort] || sortMap.latest }), this.countPosts(filter)]);

			return { posts, pagination: { total, page, limit, totalPages: Math.ceil(total / limit) } };
		} catch (exception) {
			throw exception;
		}
	};

	getSinglePostById = async (postId) => {
		try {
			const data = await postModel.findById(postId).populate("author", AUTHOR_FIELDS).populate("category", CATEGORY_FIELDS);

			if (!data) {
				throw {
					status: httpResponseMessage.notFound,
					message: "Post not found",
					statusCode: httpResponseCode.NOT_FOUND,
				};
			}

			return data;
		} catch (exception) {
			throw exception;
		}
	};

	assertOwnerOrAdmin = (post, loggedInUser) => {
		const isOwner = String(post.author?._id || post.author) === String(loggedInUser._id);
		const isAdmin = loggedInUser.role === "admin";
		if (!isOwner && !isAdmin) {
			throw {
				statusCode: httpResponseCode.UNAUTHORIZED,
				status: httpResponseMessage.unauthorized,
				message: "You are not allowed to modify this post.",
			};
		}
	};

	transformUpdatePost = async (req, oldValue) => {
		try {
			const data = req.body;

			const coverImageFile = req.files?.coverImage?.[0];
			const contentImageFiles = req.files?.contentImages || [];

			let coverImage = oldValue.coverImage;
			if (coverImageFile) {
				coverImage = await FileUploadService.uploadFile(coverImageFile.path, "uploads");
			}

			let images = [...oldValue.images];

			if (data.removeImages) {
				const removeImages = Array.isArray(data.removeImages) ? data.removeImages : [data.removeImages];
				images = images.filter((img) => !removeImages.includes(img));
			}

			if (contentImageFiles.length) {
				const uploadedImages = await Promise.all(contentImageFiles.map((file) => FileUploadService.uploadFile(file.path, "uploads")));
				images.push(...uploadedImages);
			}

			let slug = oldValue.slug;

			if (data.title && data.title !== oldValue.title) {
				slug = await this.generateUniqueSlug(data.title);
			}

			let publishedAt = oldValue.publishedAt;

			if (data.status) {
				if (data.status === "published" && !oldValue.publishedAt) {
					publishedAt = new Date();
				}

				if (data.status !== "published") {
					publishedAt = null;
				}
			}

			return {
				title: data.title ?? oldValue.title,
				slug,
				desc: data.desc ?? oldValue.desc,
				content: data.content ?? oldValue.content,
				category: data.category ?? oldValue.category,
				status: data.status ?? oldValue.status,
				publishedAt,
				coverImage,
				images,
			};
		} catch (exception) {
			throw exception;
		}
	};

	updatePost = async (id, data, loggedInUser) => {
		try {
			const existing = await postModel.findById(id);
			if (!existing) {
				throw {
					status: httpResponseMessage.notFound,
					message: "Post not found",
					statusCode: httpResponseCode.NOT_FOUND,
				};
			}

			this.assertOwnerOrAdmin(existing, loggedInUser);

			if (data.category && String(data.category) !== String(existing.category)) {
				const newCategory = await categoryModel.findById(data.category);
				if (!newCategory) {
					throw {
						statusCode: httpResponseCode.BAD_REQUEST,
						status: httpResponseMessage.validationFailed,
						message: "Selected category does not exist.",
					};
				}
				await categoryModel.findByIdAndUpdate(existing.category, { $inc: { postCount: -1 } });
				await categoryModel.findByIdAndUpdate(data.category, { $inc: { postCount: 1 } });
			}

			const updated = await postModel.findByIdAndUpdate(id, { $set: data }, { new: true }).populate("author", AUTHOR_FIELDS).populate("category", CATEGORY_FIELDS);

			return updated;
		} catch (exception) {
			throw exception;
		}
	};

	deletePostById = async (postId, loggedInUser) => {
		try {
			const post = await postModel.findById(postId);
			if (!post) {
				throw {
					status: httpResponseMessage.notFound,
					message: "Post not found",
					statusCode: httpResponseCode.NOT_FOUND,
				};
			}

			this.assertOwnerOrAdmin(post, loggedInUser);

			await postModel.findByIdAndDelete(postId);
			await categoryModel.findByIdAndUpdate(post.category, { $inc: { postCount: -1 } });

			return post;
		} catch (exception) {
			throw exception;
		}
	};

	getPostBySlug = async (slug, loggedInUser = null) => {
		try {
			const post = await postModel.findOne({ slug }).populate("author", AUTHOR_FIELDS).populate("category", CATEGORY_FIELDS);

			if (!post) {
				throw {
					status: httpResponseMessage.notFound,
					message: "Post not found",
					statusCode: httpResponseCode.NOT_FOUND,
				};
			}

			if (post.status !== "published") {
				const isOwner = loggedInUser && String(post.author?._id) === String(loggedInUser._id);
				const isAdmin = loggedInUser?.role === "admin";
				if (!isOwner && !isAdmin) {
					throw {
						status: httpResponseMessage.notFound,
						message: "Post not found",
						statusCode: httpResponseCode.NOT_FOUND,
					};
				}
			}

			return post;
		} catch (exception) {
			throw exception;
		}
	};
}

export const postSvc = new postService();
