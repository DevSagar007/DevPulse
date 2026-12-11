import pg from "pg"
import { readFile } from "node:fs/promises"
import config from "../config"

// pg returns BIGINT (OID 20) as a string to avoid precision loss. Our ids stay
// far below 2^53, so parse them as numbers: the API returns "id": 1, not "1".
pg.types.setTypeParser(20, (value) => Number.parseInt(value, 10))

const pool = new pg.Pool({
    connectionString: config.connect_string
})

// Create the tables (idempotent) and check the connection.
const initDB = async () => {
    try {
        const schema = await readFile(new URL("./schema.sql", import.meta.url), "utf8")
        await pool.query(schema)
        const result = await pool.query("SELECT NOW()")
        console.log("Database connected successfully")
        console.log("Database time:", result.rows[0].now)

    } catch (error) {
        console.log("Database connection failed", error)
        process.exit(1)
    }
}
export {pool, initDB}
