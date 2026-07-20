import Joi from "joi";

const objectIdPattern = /^[0-9a-fA-F]{24}$/;

export const createCommentDTO = Joi.object({
	content: Joi.string().trim().min(1).max(2000).required().messages({
		"string.empty": "Comment cannot be empty.",
		"string.max": "Comment must not exceed 2000 characters.",
	}),

	post: Joi.string().regex(objectIdPattern).required().messages({
		"string.empty": "Post id is required.",
		"string.pattern.base": "Post id must be a valid id.",
	}),

	parentComment: Joi.string().regex(objectIdPattern).allow(null).optional().messages({
		"string.pattern.base": "Parent comment id must be a valid id.",
	}),
});

export const updateCommentDTO = Joi.object({
	content: Joi.string().trim().min(1).max(2000).required().messages({
		"string.empty": "Comment cannot be empty.",
		"string.max": "Comment must not exceed 2000 characters.",
	}),
});
