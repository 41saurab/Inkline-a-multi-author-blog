import express from "express";
import { checkLogin } from "../../middlewares/auth-middleware.js";
import { tagCtrl } from "./tag-controller.js";
import { bodyValidator } from "../../middlewares/request-validator-middleware.js";
import { createTagDTO, setPostTagsDTO } from "./tag-request.js";

const tagRouter = express.Router();

tagRouter.get("/", tagCtrl.getAllTags);
tagRouter.get("/post/:postId", tagCtrl.getTagsForPost);
tagRouter.get("/:slug/posts", tagCtrl.getPostsByTagSlug);

tagRouter.post("/", checkLogin, bodyValidator(createTagDTO), tagCtrl.createTag);
tagRouter.put("/post/:postId", checkLogin, bodyValidator(setPostTagsDTO), tagCtrl.setPostTags);

export default tagRouter;
