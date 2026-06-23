import type { Knex } from "knex";
import path from "path";

const config: Record<string, Knex.Config> = {
  development: {
    client: "pg",
    connection: {
      host: "localhost",
      port: 5432,
      user: "admin",
      password: "password123",
      database: "fintech_api",
    },
    migrations: {
      directory: path.resolve(__dirname, "..", "shared", "infra", "database", "migrations"),
      extension: "ts",
    },
  },
};

export default config;
