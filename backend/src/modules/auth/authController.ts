import makeLogger from "@config/logger.js";
import { NextFunction, Request, RequestHandler, Response } from "express";
import passport from "passport";
import jwt from "jsonwebtoken";
import { ACCESS_SIGN } from "./authMiddleware.js";
import loadSecret from "@config/secret_loader.js";

export const ACCESS_COOKIE_NAME = "accessToken";
const ACCESS_EXPIRE_TIME_SECS = 60 * 60 * 24 * 30; // 30 days
const COOKIE_DOMAIN = loadSecret("COOKIE_DOMAIN");

export const authLogger = makeLogger({ moduleName: "auth", level: "info" });

export function google(req: Request, res: Response, next: NextFunction) {
  const platform = req.query.platform;
  if (platform !== "web" && platform !== "app") {
    return res.status(400).json({ error: "Missing or invalid platform" });
  }

  (
    passport.authenticate("google", {
      scope: ["profile"],
      state: platform,
    }) as RequestHandler
  )(req, res, next);
}

export function google_callback(req: Request, res: Response) {
  const user = req.user;
  const platform = req.query.state;
  if (user === undefined || (platform !== "web" && platform !== "app")) {
    authLogger.error("Google Callback came with unexpected user/platform");
    return res.status(500).send();
  }

  const token = jwt.sign(user, ACCESS_SIGN, {
    expiresIn: ACCESS_EXPIRE_TIME_SECS,
  });

  if (platform === "web") {
    res
      .cookie(ACCESS_COOKIE_NAME, token, {
        httpOnly: true,
        secure: process.env.NODE_ENV !== "development",
        sameSite: "strict",
        domain: COOKIE_DOMAIN,
        maxAge: ACCESS_EXPIRE_TIME_SECS * 1000,
      })
      .send();
  } else {
    res.send({ accessToken: token });
  }
}
