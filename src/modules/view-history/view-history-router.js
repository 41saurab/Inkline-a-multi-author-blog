import express from "express";
import { checkLogin } from "../../middlewares/auth-middleware.js";
import { viewHistoryCtrl } from "./view-history-controller.js";

const viewHistoryRouter = express.Router();

viewHistoryRouter.get("/post/:postId", checkLogin, viewHistoryCtrl.getViewHistoryForPost);

export default viewHistoryRouter;
