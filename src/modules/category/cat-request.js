import Joi from "joi";

export const createCategoryDTO = Joi.object({
	name: Joi.string().trim().min(2).max(255).required().messages({
		"string.empty": "Category name is required.",
	}),
	desc: Joi.string().trim().max(300).allow(null, "").optional(),
});

export const updateCategoryDTO = Joi.object({
    name: Joi.string().trim().min(2).max(255).optional().messages({
        "string.empty": "Category name cannot be empty.",
    }),
    desc: Joi.string().trim().max(300).allow(null, "").optional(),
});