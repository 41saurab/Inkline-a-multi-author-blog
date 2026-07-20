import express from "express";
import { checkLogin } from "../../middlewares/auth-middleware.js";
import { bookmarkPostCtrl } from "./bookmark-post-controller.js";

const bookmarkPostRouter = express.Router();

bookmarkPostRouter.get("/", checkLogin, bookmarkPostCtrl.getMyBookmarks);
bookmarkPostRouter.post("/post/:postId", checkLogin, bookmarkPostCtrl.toggleBookmark);
bookmarkPostRouter.get("/post/:postId/status", checkLogin, bookmarkPostCtrl.getBookmarkStatus);

export default bookmarkPostRouter;
