import express from "express";
import { checkLogin } from "../../middlewares/auth-middleware.js";
import { likeCtrl } from "./like-controller.js";

const likeRouter = express.Router();

likeRouter.post("/post/:postId", checkLogin, likeCtrl.togglePostLike);
likeRouter.get("/post/:postId/status", checkLogin, likeCtrl.getPostLikeStatus);

likeRouter.post("/comment/:commentId", checkLogin, likeCtrl.toggleCommentLike);
likeRouter.get("/comment/:commentId/status", checkLogin, likeCtrl.getCommentLikeStatus);

export default likeRouter;
