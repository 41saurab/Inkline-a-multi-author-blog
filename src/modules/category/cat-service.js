import httpResponseCode from "../../constants/http-response-code.js";
import httpResponseMessage from "../../constants/http-response-message.js";
import { categoryModel } from "./cat-model.js";
import slugify from "slugify";

class categoryService {
	createCategory = async (data, adminId) => {
		try {
			const slug = slugify(data.name, { lower: true, strict: true });

			const existing = await categoryModel.findOne({
				$or: [{ name: data.name }, { slug }],
			});

			if (existing) {
				throw {
					statusCode: httpResponseCode.CONFLICT,
					status: httpResponseMessage.conflict,
					message: "A category with this name already exists.",
				};
			}

			const category = new categoryModel({
				name: data.name,
				slug,
				desc: data.desc || null,
				createdBy: adminId,
			});

			return await category.save();
		} catch (exception) {
			throw exception;
		}
	};

	getCategories = async () => {
		try {
			const categories = await categoryModel.find().sort({ createdAt: -1 });
			return {
				total: categories.length,
				categories,
			};
		} catch (exception) {
			throw exception;
		}
	};

	getCategoryById = async (id) => {
		try {
			const category = await categoryModel.findById(id);
			console.log(category);
			return category;
		} catch (exception) {
			throw exception;
		}
	};

	getCategoryBySlug = async (slug) => {
		try {
			const category = await categoryModel.findOne({ slug });
			return category;
		} catch (exception) {
			throw exception;
		}
	};

	updateCategory = async (id, data, adminId) => {
		try {
			const slug = slugify(data.name, { lower: true, strict: true });

			const existing = await categoryModel.findOne({
				_id: { $ne: id },
				$or: [{ name: data.name }, { slug }],
			});

			if (existing) {
				throw {
					statusCode: httpResponseCode.CONFLICT,
					status: httpResponseMessage.conflict,
					message: "A category with this name already exists.",
				};
			}

			const category = await categoryModel.findOneAndUpdate({ _id: id }, { name: data.name, slug, desc: data.desc || null, updatedBy: adminId }, { new: true });
			return category;
		} catch (exception) {
			throw exception;
		}
	};

	deleteCategory = async (id, adminId) => {
		try {
			const category = await categoryModel.findById(id);
			if (!category) {
				throw {
					statusCode: httpResponseCode.NOT_FOUND,
					status: httpResponseMessage.notFound,
					message: "Category not found.",
				};
			}

			if (category.postCount > 0) {
				throw {
					statusCode: httpResponseCode.CONFLICT,
					status: httpResponseMessage.conflict,
					message: "Cannot delete a category that still has posts assigned to it.",
				};
			}

			await categoryModel.findOneAndDelete({ _id: id });
			return category;
		} catch (exception) {
			throw exception;
		}
	};
}

export const catSvc = new categoryService();
