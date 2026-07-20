import Joi from "joi";

export const createTagDTO = Joi.object({
	name: Joi.string().trim().min(2).max(255).required().messages({
		"string.empty": "Tag name is required.",
		"string.min": "Tag name must be at least 2 characters.",
		"string.max": "Tag name must not exceed 255 characters.",
	}),
});

export const setPostTagsDTO = Joi.object({
	tags: Joi.array().items(Joi.string().trim().min(2).max(255)).min(0).max(10).required().messages({
		"array.max": "A post can have at most 10 tags.",
	}),
});
