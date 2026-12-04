import "server-only";
import { neon } from "@neondatabase/serverless";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL is missing. Connect the Buldabul Neon database in Vercel.");
export const sql = neon(connectionString);
