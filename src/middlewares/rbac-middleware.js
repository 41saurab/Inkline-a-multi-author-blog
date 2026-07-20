import httpResponseCode from "../constants/http-response-code.js";
import httpResponseMessage from "../constants/http-response-message.js";

export const checkPermission = (allowedRoles) => {
	return (req, res, next) => {
		if (!Array.isArray(allowedRoles) || allowedRoles.length === 0) {
			return next({
				statusCode: httpResponseCode.UNAUTHENTICATED,
				status: httpResponseMessage.unauthenticated,
				message: "No roles configured for this route.",
			});
		}

		const userRole = req.loggedInUser?.role;
		if (!userRole) {
			return next({
				statusCode: httpResponseCode.UNAUTHENTICATED,
				status: httpResponseMessage.unauthenticated,
				message: "User role not found. Ensure checkLogin runs first.",
			});
		}

		if (allowedRoles.includes(userRole)) {
			return next();
		}

		next({
			statusCode: httpResponseCode.UNAUTHORIZED,
			status: httpResponseMessage.unauthorized,
			message: "You do not have permission to access this resource.",
		});
	};
};
