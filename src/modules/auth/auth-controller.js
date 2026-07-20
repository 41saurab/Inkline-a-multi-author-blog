import httpResponseCode from "../../constants/http-response-code.js";
import httpResponseMessage from "../../constants/http-response-message.js";
import { authSvc } from "./auth-service.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { generateDateTime, generateRandomString } from "../../utilities/helpers.js";

class AuthController {
	register = async (req, res, next) => {
		try {
			const formattedData = await authSvc.transformCreateUser(req);
			const user = await authSvc.registerUser(formattedData);

			res.json({
				status: httpResponseMessage.auth.registerSuccess,
				message: "Registered successfully, please check your email to activate your account",
				data: user,
			});
		} catch (exception) {
			next(exception);
		}
	};

	login = async (req, res, next) => {
		try {
			const { email, password } = req.body;

			const user = await authSvc.getUserByFilter({ email });

			const passwordMatch = bcrypt.compareSync(password, user.password);

			if (!passwordMatch) {
				throw {
					statusCode: httpResponseCode.UNAUTHENTICATED,
					status: httpResponseMessage.user.credentialNotMatch,
					message: "Incorrect email or password",
				};
			}

			const token = jwt.sign({ sub: user._id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || "10h" });

			const refreshToken = jwt.sign({ sub: user._id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || "15d" });

			res.json({
				status: httpResponseMessage.user.loginSuccess,
				message: "Login successful.",
				data: {
					token: token,
					refreshToken: refreshToken,
					user: {
						_id: user._id,
						username: user.username,
						email: user.email,
						role: user.role,
						avatar: user.avatar,
					},
				},
				options: null,
			});
		} catch (exception) {
			next(exception);
		}
	};

	refreshToken = (req, res, next) => {
		try {
			const loggedInUser = req.loggedInUser;

			const payload = {
				sub: loggedInUser._id,
			};

			const token = jwt.sign(payload, process.env.JWT_SECRET, {
				expiresIn: "10h",
			});

			const refreshToken = jwt.sign(payload, process.env.JWT_SECRET, {
				expiresIn: "15d",
			});

			res.json({
				status: httpResponseMessage.success,
				message: "Token refreshed successfully",
				data: {
					token: token,
					refreshToken: refreshToken,
				},
				options: null,
			});
		} catch (exception) {
			next(exception);
		}
	};

	forgotPassword = async (req, res, next) => {
		try {
			const { email } = req.body;

			const user = await authSvc.getUserByFilter({ email });

			if (!user) {
				throw {
					statusCode: httpResponseCode.NOT_FOUND,
					status: httpResponseMessage.notFound,
					message: "User not found",
				};
			}

			const token = generateRandomString(32);

			await authSvc.updateUser(
				{
					passwordResetToken: token,
					passwordResetExpires: generateDateTime(15),
				},
				user._id,
			);

			await authSvc.sendForgotPasswordEmail({
				email: user.email,
				fullName: user.username,
				token: token,
			});

			res.json({
				message: "Password reset email sent",
			});
		} catch (exception) {
			next(exception);
		}
	};

	resetPassword = async (req, res, next) => {
		try {
			const { email, token, newPassword } = req.body;
			const user = await authSvc.getUserByFilter({ email, passwordResetToken: token });

			if (!user.passwordResetExpires || new Date() > user.passwordResetExpires) {
				throw {
					statusCode: httpResponseCode.BAD_REQUEST,
					status: httpResponseMessage.validationFailed,
					message: "Reset link has expired.",
				};
			}

			const hashedPassword = bcrypt.hashSync(newPassword, 10);
			await authSvc.updateUser(
				{
					password: hashedPassword,
					passwordResetToken: null,
					passwordResetExpires: null,
				},
				user._id,
			);

			res.json({
				status: httpResponseMessage.auth.passwordResetSuccess,
				message: "Password reset successfully. Please login.",
				data: null,
				options: null,
			});
		} catch (exception) {
			next(exception);
		}
	};

	getLoggedInUser = (req, res, next) => {
		try {
			res.json({
				status: httpResponseMessage.user.fetchSuccess,
				message: "Your profile",
				data: req.loggedInUser,
				options: null,
			});
		} catch (exception) {
			next(exception);
		}
	};

	getUserList = async (req, res, next) => {
		try {
			const role = req.query.role || null;
			let filter = { _id: { $ne: req.loggedInUser._id } };
			if (role) {
				filter.role = role;
			}

			const users = await authSvc.getListOfUsers(filter);
			res.json({
				status: httpResponseMessage.user.listSuccess,
				message: "User list fetched successfully",
				data: users,
				options: null,
			});
		} catch (exception) {
			next(exception);
		}
	};

	getPublicProfile = async (req, res, next) => {
		try {
			const { userId } = req.params;
			const user = await authSvc.getUserByFilter({ _id: userId });

			res.json({
				status: httpResponseMessage.user.fetchSuccess,
				message: "User fetched successfully",
				data: {
					_id: user._id,
					username: user.username,
					avatar: user.avatar,
					bio: user.bio,
				},
				options: null,
			});
		} catch (exception) {
			next(exception);
		}
	};

	getUserById = async (req, res, next) => {
		try {
			const { userId } = req.params;
			const user = await authSvc.getUserByFilter({ _id: userId });

			res.json({
				status: httpResponseMessage.user.fetchSuccess,
				message: "User fetched successfully",
				data: {
					_id: user._id,
					username: user.username,
					email: user.email,
					avatar: user.avatar,
					bio: user.bio,
					role: user.role,
					createdAt: user.createdAt,
				},
				options: null,
			});
		} catch (exception) {
			next(exception);
		}
	};

	updateUserById = async (req, res, next) => {
		try {
			const existingUser = await authSvc.getUserByFilter({ _id: req.params.userId });
			const updatedData = await authSvc.transformUpdateUser(req, existingUser);

			const updatedUser = await authSvc.updateUser(updatedData, req.params.userId);

			res.json({
				status: httpResponseMessage.user.updateSuccess,
				message: "User updated successfully",
				data: updatedUser,
				options: null,
			});
		} catch (exception) {
			next(exception);
		}
	};
}

export const authCtrl = new AuthController();
