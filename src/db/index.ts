import pg from "pg"
import { readFile } from "node:fs/promises"
import config from "../config"

// Return BIGINT ids as numbers (1), not strings ("1")
pg.types.setTypeParser(20, (value) => Number.parseInt(value, 10))

const pool = new pg.Pool({
    connectionString: config.connect_string
})

// Create tables if needed and test the connection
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
