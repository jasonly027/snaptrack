import fs from "fs";

/**
 * Loads `key` secret from the environment or from file `key`+ "_FILE".
 * Prioritizes loading from environment. Throws if neither value can be
 * retrieved.
 */
export default function loadSecret(key: string): string {
  const from_env = process.env[key];
  if (from_env) return from_env;

  const secret_file = key + "_FILE";
  if (fs.existsSync(secret_file)) {
    return fs.readFileSync(secret_file, "utf8").trim();
  }

  throw new Error(
    `Missing secret from env (${key}) or from file (${key}_FILE)`,
  );
}
