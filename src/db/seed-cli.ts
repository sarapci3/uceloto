import "dotenv/config";
import { seedDatabase } from "./seed";
import { pool } from "./index";

seedDatabase()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
