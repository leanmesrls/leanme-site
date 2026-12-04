import { defineConfig } from "drizzle-kit";

export default defineConfig({
  schema: "./lib/lean-academy/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.LEANACADEMY_DATABASE_URL_UNPOOLED || process.env.LEANACADEMY_DATABASE_URL || "",
  },
});
