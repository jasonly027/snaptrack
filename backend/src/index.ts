import { appLogger } from "@config/logger.js";
import { authenticateApi } from "@module/auth/authMiddleware.js";
import { authRouter } from "@module/auth/authRoutes.js";
import cookieParser from "cookie-parser";
import express, { Router } from "express";

const app = express();

app.use(express.json());
app.use(cookieParser());

app.use("/auth", authRouter);

const apiRouter = Router();
app.use("/api", authenticateApi, apiRouter);

const PORT = 8080;
app.listen(PORT, function () {
  appLogger.info(`Listening on http://localhost:${PORT.toString()}`);
});
