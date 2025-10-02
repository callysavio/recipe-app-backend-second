import express from "express";
import { createRecipe } from "../controllers/recipe/createRecipe.js";
import { getSingleRecipe } from "../controllers/recipe/getSingleRecipe.js";
import { getRecipes } from "./../controllers/recipe/getAllRecipes.js";
import upload from "../middleware/upload.js";
import { checkRole, authorizeUser } from "../middleware/auth.js";

// configure exress route
const router = express.Router();

//define route endpoints for recipe
router.post(
  "/create-recipe",
  upload.single("image"),
  authorizeUser,
  checkRole("admin", "regular"),
  createRecipe
);
router.get(
  "/recipe-details/:id",
  authorizeUser,
  checkRole("admin", "regular"),
  getSingleRecipe
);
router.get("/all-recipes", getRecipes);

export default router;
