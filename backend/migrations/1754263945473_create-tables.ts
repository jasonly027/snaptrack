import {
  ColumnDefinitions,
  MigrationBuilder,
  PgLiteral,
} from "node-pg-migrate";

export const shorthands: ColumnDefinitions | undefined = {
  id: {
    type: "INT",
    primaryKey: true,
    sequenceGenerated: {
      precedence: "ALWAYS",
    },
  },
  created_at: {
    type: "TIMESTAMPTZ",
    notNull: true,
    default: new PgLiteral("current_timestamp"),
  },
};

export function up(pgm: MigrationBuilder): void {
  pgm.createTable("users", {
    id: {
      type: "TEXT",
      primaryKey: true,
    },
    first_name: {
      type: "TEXT",
    },
    last_name: {
      type: "TEXT",
    },
    created_at: "created_at",
  });
}
