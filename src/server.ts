import app from "./app";
import config from "./config";
import { initDB } from "./db";

// Local / Render: create tables, then start listening
initDB().then(() => {
    app.listen(config.port, () => {
        console.log(`DevPulse API listening on port ${config.port}`)
    })
})
