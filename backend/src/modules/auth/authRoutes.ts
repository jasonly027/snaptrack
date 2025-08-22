import { RequestHandler, Router } from "express";
import passport from "passport";
import { google, google_callback } from "./authController.js";
import { authenticateRefresh } from "./authMiddleware.js";

export const authRouter = Router();

authRouter.get("/google", google);

authRouter.get(
  "/google/callback",
  passport.authenticate("google", { session: false }) as RequestHandler,
  google_callback,
);

authRouter.get("/refresh", authenticateRefresh);
