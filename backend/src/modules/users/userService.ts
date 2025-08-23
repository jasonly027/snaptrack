import db from "@config/database.js";
import makeLogger from "@config/logger.js";
import { User, UserSchema } from "./userModel.js";

const usersLogger = makeLogger({ moduleName: "users", level: "info" });

export async function createUser({
  id,
  first_name,
  last_name,
}: {
  id: string;
  first_name?: string;
  last_name?: string;
}) {
  try {
    await db.query(
      "INSERT INTO users(id, first_name, last_name) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING",
      [id, first_name, last_name],
    );
  } catch (err) {
    usersLogger.error("createUser", { err });
    throw err;
  }
}

export async function findUser(id: string): Promise<User | null> {
  try {
    const res = await db.query("SELECT * FROM users WHERE id = $1", [id]);
    return res.rowCount == 1 ? UserSchema.parse(res.rows[0]) : null;
  } catch (err) {
    usersLogger.error("findUser", { err });
    throw err;
  }
}
