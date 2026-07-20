import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
	{
		username: {
			type: String,
			required: true,
			unique: true,
			maxlength: 30,
		},

		email: {
			type: String,
			required: true,
			unique: true,
			maxlength: 255,
		},

		password: {
			type: String,
			required: true,
		},

		avatar: {
			type: String,
			default: "https://upload.wikimedia.org/wikipedia/commons/8/89/Portrait_Placeholder.png",
		},

		bio: {
			type: String,
			maxlength: 500,
			default: "",
		},

		role: {
			type: String,
			maxlength: 20,
			default: "user",
		},

		passwordResetToken: {
			type: String,
			default: null,
		},

		passwordResetExpires: {
			type: Date,
			default: null,
		},
	},
	{
		timestamps: true,
		autoCreate: true,
		autoIndex: true,

		//exclude in JSON response
		toJSON: {
			transform: (doc, ret) => {
				delete ret.password;
				return ret;
			},
		},
	},
);

export const userModel = mongoose.model("User", userSchema);
