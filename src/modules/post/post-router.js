import express from "express";
import { checkLogin, optionalAuth } from "../../middlewares/auth-middleware.js";
import { postCtrl } from "./post-controller.js";
import { bodyValidator } from "../../middlewares/request-validator-middleware.js";
import { createPostDTO, updatePostDTO } from "./post-request.js";
import uploadFile from "../../middlewares/file-upload-middleware.js";

const postRouter = express.Router();

postRouter.get("/", postCtrl.getPublicPosts);

postRouter.post(
	"/",
	checkLogin,
	uploadFile("image", 5).fields([
		{ name: "coverImage", maxCount: 1 },
		{ name: "contentImages", maxCount: 10 },
	]),
	bodyValidator(createPostDTO),
	postCtrl.createPost,
);

postRouter.get("/me/all", checkLogin, postCtrl.getMyPosts);

postRouter.get("/slug/:slug", optionalAuth, postCtrl.getPostBySlug);

postRouter.get("/:postId", checkLogin, postCtrl.getPostById);

postRouter.put(
	"/:postId",
	checkLogin,
	uploadFile("image", 5).fields([
		{ name: "coverImage", maxCount: 1 },
		{ name: "contentImages", maxCount: 10 },
	]),
	bodyValidator(updatePostDTO),
	postCtrl.updatePost,
);
postRouter.delete("/:postId", checkLogin, postCtrl.deletePost);

export default postRouter;
