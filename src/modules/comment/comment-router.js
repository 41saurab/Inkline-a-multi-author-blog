import express from "express";
import { checkLogin } from "../../middlewares/auth-middleware.js";
import { commentCtrl } from "./comment-controller.js";
import { bodyValidator } from "../../middlewares/request-validator-middleware.js";
import { createCommentDTO, updateCommentDTO } from "./comment-request.js";

const commentRouter = express.Router();

commentRouter.get("/post/:postId", commentCtrl.getCommentsByPost);

commentRouter.post("/", checkLogin, bodyValidator(createCommentDTO), commentCtrl.createComment);
commentRouter.put("/:commentId", checkLogin, bodyValidator(updateCommentDTO), commentCtrl.updateComment);
commentRouter.delete("/:commentId", checkLogin, commentCtrl.deleteComment);

export default commentRouter;
