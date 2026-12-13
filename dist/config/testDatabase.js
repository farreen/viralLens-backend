import { pool } from "./database.js";
async function testDatabase() {
    try {
        const result = await pool.query("SELECT NOW() AS current_time");
        console.log("Database connected!");
        console.log(result.rows[0]);
    }
    catch (error) {
        console.error("Database connection failed:", error);
    }
    finally {
        await pool.end();
    }
}
testDatabase();
