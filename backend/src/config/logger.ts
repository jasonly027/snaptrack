import winston, { createLogger, format, Logger, transports } from "winston";

export default function makeLogger({
  moduleName,
  level,
}: {
  moduleName: string;
  level: string;
}): Logger {
  return createLogger({
    level,
    transports: [new transports.Console()],
    format: winston.format.combine(
      format.colorize({ level: true }),
      format.errors({ stack: true }),
      format.timestamp({ format: "YYYY-MM-DD hh:mm:ss.SSS" }),
      format.printf(({ timestamp, level, message, ...rest }) => {
        const info = Object.keys(rest).length ? JSON.stringify(rest) : "";
        return `${timestamp as string} ${level}:${moduleName}: ${message as string} ${info}`;
      }),
    ),
  });
}

export const appLogger = makeLogger({ moduleName: "app", level: "info" });
