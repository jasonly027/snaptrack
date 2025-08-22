import makeLogger from "@config/logger.js";
import {
  CookieOptions,
  NextFunction,
  Request,
  RequestHandler,
  Response,
} from "express";
import passport from "passport";
import jwt from "jsonwebtoken";
import { ACCESS_SIGN, REFRESH_SIGN } from "./authMiddleware.js";

const ACCESS_COOKIE_NAME = "accessToken";
const ACCESS_EXPIRE_TIME_SECS = 60 * 60 * 12; // 12 hours

const REFRESH_COOKIE_NAME = "refreshToken";
const REFRESH_EXPIRE_TIME_SECS = 60 * 60 * 24 * 15; // 15 days

const authLogger = makeLogger({ moduleName: "auth", level: "info" });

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
  const SECURE_COOKIE_OPT: CookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV !== "development",
    sameSite: "strict",
    domain: process.env.COOKIE_DOMAIN,
  };

  const user = req.user;
  const platform = req.query.state;
  if (user === undefined || (platform !== "web" && platform !== "app")) {
    authLogger.error("Google Callback came with unexpected user/platform");
    return res.status(500).send();
  }

  const accessToken = jwt.sign(user, ACCESS_SIGN, {
    expiresIn: ACCESS_EXPIRE_TIME_SECS,
  });
  const refreshToken = jwt.sign({ id: user.id }, REFRESH_SIGN, {
    expiresIn: REFRESH_EXPIRE_TIME_SECS,
  });

  if (platform === "web") {
    res
      .cookie(ACCESS_COOKIE_NAME, accessToken, {
        ...SECURE_COOKIE_OPT,
        maxAge: ACCESS_EXPIRE_TIME_SECS * 1000,
      })
      .cookie(REFRESH_COOKIE_NAME, refreshToken, {
        ...SECURE_COOKIE_OPT,
        maxAge: REFRESH_EXPIRE_TIME_SECS * 1000,
      })
      .send();
  } else {
    res.send({ accessToken, refreshToken });
  }
}
