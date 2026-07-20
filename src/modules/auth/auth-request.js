import Joi from "joi";

const passwordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#])[A-Za-z\d@$!%*?&#]{8,25}$/;

export const userRegistrationDTO = Joi.object({
	username: Joi.string()
		.trim()
		.min(3)
		.max(30)
		.regex(/^[a-zA-Z0-9_]+$/)
		.required()
		.messages({
			"string.empty": "Username is required.",
			"string.min": "Username must be at least 3 characters.",
			"string.max": "Username must not exceed 30 characters.",
			"string.pattern.base": "Username can only contain letters, numbers, and underscores.",
		}),

	email: Joi.string().trim().lowercase().email().max(255).required().messages({
		"string.empty": "Email is required.",
		"string.email": "Please provide a valid email address.",
		"string.max": "Email must not exceed 255 characters.",
	}),

	password: Joi.string().regex(passwordPattern).required().messages({
		"string.empty": "Password is required.",
		"string.pattern.base": "Password must be 8-25 characters with at least one uppercase, lowercase, number, and special character.",
	}),

	confirmPassword: Joi.string().equal(Joi.ref("password")).required().messages({
		"any.only": "Passwords do not match.",
		"string.empty": "Confirm password is required.",
	}),

	bio: Joi.string().max(500).allow(null, "").optional().messages({
		"string.max": "Bio must not exceed 500 characters.",
	}),

	avatar: Joi.string().uri().allow(null, "").optional().messages({
		"string.uri": "Avatar must be a valid URL.",
	}),

	role: Joi.string().valid("user").optional().messages({
		"any.only": "Role must be user or admin.",
	}),
});

export const loginDTO = Joi.object({
	email: Joi.string().email().required(),
	password: Joi.string().required(),
});

export const forgotPasswordDTO = Joi.object({
	email: Joi.string().email().required(),
});

export const resetPasswordDTO = Joi.object({
	token: Joi.string().required(),
	email: Joi.string().email().required(),
	newPassword: Joi.string().regex(passwordPattern).required().messages({
		"string.empty": "Password is required.",
		"string.pattern.base": "Password must be 8-25 chars with at least one uppercase, lowercase, number, and special character.",
	}),
	confirmPassword: Joi.string().equal(Joi.ref("newPassword")).required().messages({
		"any.only": "Passwords do not match.",
	}),
});

export const userUpdateDTO = Joi.object({
	email: Joi.string().email().optional().messages({
		"string.email": "Please provide a valid email address.",
	}),
	bio: Joi.string().max(500).allow(null, "").optional().messages({
		"string.max": "Bio must not exceed 500 characters.",
	}),
	password: Joi.string().regex(passwordPattern).optional().messages({
		"string.pattern.base": "Password must be 8-25 chars with at least one uppercase, lowercase, number, and special character.",
	}),
	confirmPassword: Joi.string().valid(Joi.ref("password")).when("password", { is: Joi.exist(), then: Joi.required() }).messages({ "any.only": "Passwords do not match." }),
}).min(1);
