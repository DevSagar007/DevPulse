import dotenv from "dotenv"
import path from "path"

// Load .env locally (on Vercel/Render the env vars are set in the dashboard)
dotenv.config({
    path: path.join(process.cwd(), '.env'),
    quiet: true,
})
const config = {
    port: Number(process.env.PORT) || 5000,
    connect_string: process.env.CONNECTIONSTRING as string,
    jwt_secret: process.env.JWT_SECRET as string,
    jwt_expires_in: process.env.JWT_EXPIRES_IN ?? "7d",
}

if (!config.connect_string) {
    throw new Error("CONNECTIONSTRING is missing in .env");
}

if (!config.jwt_secret) {
    throw new Error("JWT_SECRET is missing in .env");
}

export default config
