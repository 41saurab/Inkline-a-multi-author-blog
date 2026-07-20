const httpResponseMessage = {
	// Generic
	success: "SUCCESS",
	notFound: "NOT_FOUND",
	unauthenticated: "UNAUTHENTICATED",
	unauthorized: "ACCESS_DENIED",
	badRequest: "BAD_REQUEST",
	conflict: "CONFLICT",
	validationFailed: "VALIDATION_FAILED",
	tooManyRequests: "TOO_MANY_REQUESTS",
	internalServerError: "INTERNAL_SERVER_ERROR",
	serviceUnavailable: "SERVICE_UNAVAILABLE",

	// Token
	token: {
		expired: "TOKEN_EXPIRED",
		invalid: "TOKEN_INVALID",
		missing: "TOKEN_MISSING",
		refreshSuccess: "TOKEN_REFRESH_SUCCESS",
	},

	// Auth
	auth: {
		loginSuccess: "LOGIN_SUCCESS",
		logoutSuccess: "LOGOUT_SUCCESS",
		registerSuccess: "REGISTER_SUCCESS",
		passwordChangeSuccess: "PASSWORD_CHANGE_SUCCESS",
		passwordResetLinkSent: "PASSWORD_RESET_LINK_SENT",
		passwordResetSuccess: "PASSWORD_RESET_SUCCESS",
	},

	// User
	user: {
		notFound: "USER_NOT_FOUND",
		notActivated: "USER_NOT_ACTIVATED",
		credentialNotMatch: "CREDENTIAL_NOT_MATCH",
		createSuccess: "USER_CREATE_SUCCESS",
		updateSuccess: "USER_UPDATE_SUCCESS",
		deleteSuccess: "USER_DELETE_SUCCESS",
		fetchSuccess: "USER_FETCH_SUCCESS",
		listSuccess: "USER_LIST_SUCCESS",
	},

	// User profile
	userProfile: {
		fetchSuccess: "USER_PROFILE_FETCH_SUCCESS",
		updateSuccess: "USER_PROFILE_UPDATE_SUCCESS",
		deleteSuccess: "USER_PROFILE_DELETE_SUCCESS",
	},

	// File upload
	upload: {
		success: "UPLOAD_SUCCESS",
		failed: "UPLOAD_FAILED",
		invalidType: "UPLOAD_INVALID_FILE_TYPE",
		tooLarge: "UPLOAD_FILE_TOO_LARGE",
	},

	// Category
	category: {
		createSuccess: "CATEGORY_CREATE_SUCCESS",
		updateSuccess: "CATEGORY_UPDATE_SUCCESS",
		deleteSuccess: "CATEGORY_DELETE_SUCCESS",
		fetchSuccess: "CATEGORY_FETCH_SUCCESS",
		listSuccess: "CATEGORY_LIST_SUCCESS",
	},

	// Post
	post: {
		createSuccess: "CATEGORY_CREATE_SUCCESS",
		updateSuccess: "CATEGORY_UPDATE_SUCCESS",
		deleteSuccess: "CATEGORY_DELETE_SUCCESS",
		fetchSuccess: "CATEGORY_FETCH_SUCCESS",
		listSuccess: "CATEGORY_LIST_SUCCESS",
	},

	// Comment
	comment: {
		createSuccess: "COMMENT_CREATE_SUCCESS",
		updateSuccess: "COMMENT_UPDATE_SUCCESS",
		deleteSuccess: "COMMENT_DELETE_SUCCESS",
		fetchSuccess: "COMMENT_FETCH_SUCCESS",
		listSuccess: "COMMENT_LIST_SUCCESS",
	},

	// Like
	like: {
		toggleSuccess: "LIKE_TOGGLE_SUCCESS",
		fetchSuccess: "LIKE_FETCH_SUCCESS",
	},

	// View History
	viewHistory: {
		fetchSuccess: "VIEW_HISTORY_FETCH_SUCCESS",
	},

	// Bookmark
	bookmark: {
		toggleSuccess: "BOOKMARK_TOGGLE_SUCCESS",
		fetchSuccess: "BOOKMARK_FETCH_SUCCESS",
	},

	// Tags
	tag: {
		createSuccess: "TAG_CREATE_SUCCESS",
		updateSuccess: "TAG_UPDATE_SUCCESS",
		deleteSuccess: "TAG_DELETE_SUCCESS",
		fetchSuccess: "TAG_FETCH_SUCCESS",
		listSuccess: "TAG_LIST_SUCCESS",
	},
};

export default httpResponseMessage;
