import { initDB, pool } from "./index";

// npm run db:init -> create the tables once (e.g. before the first Vercel deploy)
await initDB();
await pool.end();
