import httpResponseMessage from "../../constants/http-response-message.js";
import { catSvc } from "./cat-service.js";

class categoryController {
	createCategory = async (req, res, next) => {
		try {
			const category = await catSvc.createCategory(req.body, req.loggedInUser._id);
			res.json({
				status: httpResponseMessage.category.createSuccess,
				message: "Category created successfully",
				data: category,
			});
		} catch (exception) {
			next(exception);
		}
	};

	getCategories = async (req, res, next) => {
		try {
			const categories = await catSvc.getCategories();
			res.json({
				status: httpResponseMessage.category.listSuccess,
				message: "Categories fetched successfully",
				data: categories,
			});
		} catch (exception) {
			next(exception);
		}
	};

	getCategoryById = async (req, res, next) => {
		try {
			const { id } = req.params;
			const category = await catSvc.getCategoryById(id);

			res.json({
				status: httpResponseMessage.category.fetchSuccess,
				message: "Category fetched successfully",
				data: category,
			});
		} catch (exception) {
			next(exception);
		}
	};

	getCategoryBySlug = async (req, res, next) => {
		try {
			const { slug } = req.params;
			const category = await catSvc.getCategoryBySlug(slug);
			res.json({
				status: httpResponseMessage.category.fetchSuccess,
				message: "Category fetched successfully",
				data: category,
			});
		} catch (exception) {
			next(exception);
		}
	};

	updateCategory = async (req, res, next) => {
		try {
			const { id } = req.params;
			const updatedCategory = await catSvc.updateCategory(id, req.body, req.loggedInUser._id);
			res.json({
				status: httpResponseMessage.category.updateSuccess,
				message: "Category updated successfully",
				data: updatedCategory,
			});
		} catch (exception) {
			next(exception);
		}
	};

	deleteCategory = async (req, res, next) => {
		try {
			const { id } = req.params;
			const deletedCategory = await catSvc.deleteCategory(id, req.loggedInUser._id);
			res.json({
				status: httpResponseMessage.category.deleteSuccess,
				message: "Category deleted successfully",
				data: deletedCategory,
			});
		} catch (exception) {
			next(exception);
		}
	};
}

export const catCtrl = new categoryController();
