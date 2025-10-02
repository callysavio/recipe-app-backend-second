import express from "express";
import { getUserCountByRole } from "../controllers/anaylitics/analyticsController.js";
import { getUserStats } from "../controllers/anaylitics/userStats.js";
import { getRecipeStats } from "../controllers/anaylitics/recipeStats.js";
import { getUsersWithRecipes } from "../controllers/anaylitics/getUsersWithRecipes.js";
import { authorizeUser, checkRole } from "../middleware/auth.js";

// configure exress route
const router = express.Router();
// defining endpoints from routes
router.get(
  "/user-role-count",
  authorizeUser,
  checkRole("admin"),
  getUserCountByRole
);

router.get("/user-stats", authorizeUser, checkRole("admin"), getUserStats);

router.get("/recipe-stats", authorizeUser, checkRole("admin"), getRecipeStats);

router.get(
  "/users-with-recipes",
  authorizeUser,
  checkRole("admin"),
  getUsersWithRecipes
);
export default router;
