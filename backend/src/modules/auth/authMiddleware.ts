import loadSecret from "@config/secret_loader.js";
import { expressjwt } from "express-jwt";
import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";

const GOOGLE_OAUTH_CLIENT_ID = loadSecret("GOOGLE_OAUTH_CLIENT_ID");
const GOOGLE_OAUTH_CLIENT_SECRET = loadSecret("GOOGLE_OAUTH_CLIENT_SECRET");
const GOOGLE_CALLBACK_URL = "/auth/google/callback";

export const ACCESS_SIGN = loadSecret("JWT_ACCESS_SIGN");
export const REFRESH_SIGN = loadSecret("JWT_REFRESH_SIGN");

passport.use(
  new GoogleStrategy(
    {
      clientID: GOOGLE_OAUTH_CLIENT_ID,
      clientSecret: GOOGLE_OAUTH_CLIENT_SECRET,
      callbackURL: GOOGLE_CALLBACK_URL,
    },
    function verify(accessToken, refreshToken, profile, cb) {
      // Create user account in here if needed

      const user = {
        id: profile.id,
        first_name: profile.name?.givenName,
        last_name: profile.name?.familyName,
      };
      cb(null, user);
    },
  ),
);

export const authenticateApi = expressjwt({
  secret: ACCESS_SIGN,
  algorithms: ["HS256"],
});

export const authenticateRefresh = expressjwt({
  secret: REFRESH_SIGN,
  algorithms: ["HS256"],
});
