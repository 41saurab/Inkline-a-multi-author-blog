import Joi from "joi";

const objectIdPattern = /^[0-9a-fA-F]{24}$/;

export const postIdParamDTO = Joi.object({
	postId: Joi.string().regex(objectIdPattern).required().messages({
		"string.pattern.base": "Post id must be a valid id.",
	}),
});

export const commentIdParamDTO = Joi.object({
	commentId: Joi.string().regex(objectIdPattern).required().messages({
		"string.pattern.base": "Comment id must be a valid id.",
	}),
});
