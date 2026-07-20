import express from "express";
import { checkLogin } from "../../middlewares/auth-middleware.js";
import { checkPermission } from "../../middlewares/rbac-middleware.js";
import { catCtrl } from "./cat-controller.js";
import { bodyValidator } from "../../middlewares/request-validator-middleware.js";
import { createCategoryDTO, updateCategoryDTO } from "./cat-request.js";

const catRouter = express.Router();

catRouter.post("/", checkLogin, checkPermission(["admin"]), bodyValidator(createCategoryDTO), catCtrl.createCategory);
catRouter.get("/", catCtrl.getCategories);
catRouter.get("/id/:id", catCtrl.getCategoryById);
catRouter.get("/:slug", catCtrl.getCategoryBySlug);
catRouter.put("/:id", checkLogin, checkPermission(["admin"]), bodyValidator(updateCategoryDTO), catCtrl.updateCategory);
catRouter.delete("/:id", checkLogin, checkPermission(["admin"]), catCtrl.deleteCategory);

export default catRouter;
