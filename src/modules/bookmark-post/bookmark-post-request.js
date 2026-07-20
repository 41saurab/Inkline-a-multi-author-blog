import Joi from "joi";

const objectIdPattern = /^[0-9a-fA-F]{24}$/;

export const createBookmarkPostDTO = Joi.object({
	title: Joi.string().trim().min(5).max(200).required().messages({
		"string.empty": "Title is required.",
		"string.min": "Title must be at least 5 characters.",
		"string.max": "Title must not exceed 200 characters.",
	}),

	desc: Joi.string().trim().max(300).allow(null, "").optional().messages({
		"string.max": "Description must not exceed 300 characters.",
	}),

	content: Joi.string().trim().min(20).required().messages({
		"string.empty": "Content is required.",
		"string.min": "Content must be at least 20 characters.",
	}),

	category: Joi.string().regex(objectIdPattern).required().messages({
		"string.empty": "Category is required.",
		"string.pattern.base": "Category must be a valid id.",
	}),

	status: Joi.string().valid("draft", "published").optional().messages({
		"any.only": "Status must be draft or published.",
	}),
});

export const updateBookmarkPostDTO = Joi.object({
	title: Joi.string().trim().min(5).max(200).optional().messages({
		"string.min": "Title must be at least 5 characters.",
		"string.max": "Title must not exceed 200 characters.",
	}),

	desc: Joi.string().trim().max(300).allow(null, "").optional(),

	content: Joi.string().trim().min(20).optional().messages({
		"string.min": "Content must be at least 20 characters.",
	}),

	category: Joi.string().regex(objectIdPattern).optional().messages({
		"string.pattern.base": "Category must be a valid id.",
	}),

	status: Joi.string().valid("draft", "published", "archived").optional().messages({
		"any.only": "Status must be draft, published, or archived.",
	}),

	removeImages: Joi.alternatives().try(Joi.array().items(Joi.string()), Joi.string()).optional(),
}).min(1);
