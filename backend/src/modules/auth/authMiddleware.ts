import loadSecret from "@config/secret_loader.js";
import { Request } from "express";
import { expressjwt } from "express-jwt";
import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import { ACCESS_COOKIE_NAME, authLogger } from "./authController.js";
import { createUser, findUser } from "@module/users/userService.js";

const GOOGLE_OAUTH_CLIENT_ID = loadSecret("GOOGLE_OAUTH_CLIENT_ID");
const GOOGLE_OAUTH_CLIENT_SECRET = loadSecret("GOOGLE_OAUTH_CLIENT_SECRET");
const GOOGLE_CALLBACK_URL = "/auth/google/callback";

export const ACCESS_SIGN = loadSecret("JWT_ACCESS_SIGN");

passport.use(
  new GoogleStrategy(
    {
      clientID: GOOGLE_OAUTH_CLIENT_ID,
      clientSecret: GOOGLE_OAUTH_CLIENT_SECRET,
      callbackURL: GOOGLE_CALLBACK_URL,
    },
    function verify(_accessToken, _refreshToken, profile, cb) {
      const user = {
        id: profile.id,
        first_name: profile.name?.givenName ?? null,
        last_name: profile.name?.familyName ?? null,
      };

      createUser(user)
        .then(() => findUser(user.id))
        .then((u) => {
          if (u === null) {
            authLogger.error("User not found even though just inserted", {
              id: user.id,
            });
            throw new Error("User not found");
          }
          cb(null, u);
        })
        .catch((err: unknown) => {
          cb(err, false);
        });
    },
  ),
);

export const authenticateApi = expressjwt({
  secret: ACCESS_SIGN,
  algorithms: ["HS256"],
  getToken: getAccessToken,
});

/** Extracts from Authorization header or cookie, in that order. */
function getAccessToken(req: Request): string | undefined {
  const authHeader = req.headers.authorization;
  if (typeof authHeader === "string" && authHeader.startsWith("Bearer")) {
    return authHeader.slice(7).trim();
  }

  const authCookie = req.cookies[ACCESS_COOKIE_NAME] as unknown;
  if (typeof authCookie === "string") {
    return authCookie;
  }

  return undefined;
}
