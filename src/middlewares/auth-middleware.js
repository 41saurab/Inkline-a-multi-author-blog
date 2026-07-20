import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import httpResponseCode from "../constants/http-response-code.js";
import httpResponseMessage from "../constants/http-response-message.js";
import { userModel } from "../modules/user/user-model.js";
import { authSvc } from "../modules/auth/auth-service.js";

dotenv.config({ quiet: true });

export const checkLogin = async (req, res, next) => {
	try {
		const authHeader = req.headers["authorization"];
		if (!authHeader || !authHeader.startsWith("Bearer ")) {
			throw {
				statusCode: httpResponseCode.UNAUTHENTICATED,
				status: httpResponseMessage.unauthenticated,
				message: "Login required, please provide a bearer token",
			};
		}

		const token = authHeader.split(" ")[1];
		const decoded = jwt.verify(token, process.env.JWT_SECRET);

		const user = await userModel.findById(decoded.sub).select("-password -activationToken -activationTokenExpires -passwordResetToken -passwordResetExpires");

		if (!user) {
			throw {
				statusCode: httpResponseCode.UNAUTHENTICATED,
				status: httpResponseMessage.unauthenticated,
				message: "User not found",
			};
		}

		req.loggedInUser = user;
		next();
	} catch (exception) {
		if (exception instanceof jwt.TokenExpiredError) {
			next({
				statusCode: httpResponseCode.UNAUTHENTICATED,
				status: httpResponseMessage.unauthenticated,
				message: "Token expired, please login again",
			});
		} else if (exception instanceof jwt.JsonWebTokenError) {
			next({
				statusCode: httpResponseCode.UNAUTHENTICATED,
				status: httpResponseMessage.unauthenticated,
				message: "Invalid token",
			});
		} else {
			next(exception);
		}
	}
};


export const optionalAuth = async (req, res, next) => {
	try {
		const authHeader = req.headers["authorization"];
		if (!authHeader || !authHeader.startsWith("Bearer ")) {
			return next();
		}

		const token = authHeader.split(" ")[1];
		const decoded = jwt.verify(token, process.env.JWT_SECRET);

		const user = await userModel.findById(decoded.sub).select("-password -activationToken -activationTokenExpires -passwordResetToken -passwordResetExpires");

		if (user) {
			req.loggedInUser = user;
		}

		next();
	} catch (exception) {
		next();
	}
};

export const refreshToken = async (req, res, next) => {
	try {
		let refreshToken = req.headers["refresh"] || null;
		if (!refreshToken) {
			throw {
				statusCode: httpResponseCode.UNAUTHENTICATED,
				message: "Token not found",
				status: httpResponseMessage.unauthenticated,
			};
		}

		const data = jwt.verify(refreshToken, process.env.JWT_SECRET);

		const user = await authSvc.getUserByFilter({ _id: data.sub });

		req.loggedInUser = {
			_id: user._id,
			username: user.username,
			email: user.email,
			role: user.role,
			avatar: user.avatar,
			bio: user.bio,
		};
		next();
	} catch (exception) {
		next(exception);
	}
};
