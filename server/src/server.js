import "./config/env.js";
import cors from "cors";
import cookieParser from "cookie-parser";
import express from "express";
import helmet from "helmet";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { env } from "./config/env.js";
import { ensureSchema, pool } from "./db/pool.js";
import { errorHandler, notFoundHandler } from "./middleware/errors.js";
import { authRouter } from "./routes/auth.js";
import { enquiriesRouter } from "./routes/enquiries.js";

const app = express();
const serverDirectory = path.dirname(fileURLToPath(import.meta.url));
const clientDirectory = path.resolve(serverDirectory, "../../client/dist");

app.disable("x-powered-by");
if (env.nodeEnv === "production") app.set("trust proxy", 1);

app.use(helmet());
app.use(cors({
  origin(origin, callback) {
    if (!origin || env.clientOrigins.includes(origin)) return callback(null, true);
    const error = new Error("This origin is not allowed by the server.");
    error.status = 403;
    return callback(error);
  },
  credentials: true,
}));
app.use(express.json({ limit: "20kb" }));
app.use(cookieParser());

app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
app.use("/api/auth", authRouter);
app.use("/api/enquiries", enquiriesRouter);

if (env.nodeEnv === "production" && existsSync(path.join(clientDirectory, "index.html"))) {
  app.use(express.static(clientDirectory, { index: false }));
  app.get(/^\/(?!api(?:\/|$)).*/, (_req, res) => {
    res.sendFile(path.join(clientDirectory, "index.html"));
  });
}

app.use(notFoundHandler);
app.use(errorHandler);

await ensureSchema();
app.listen(env.port, () => console.info(`Tour Enquiry API is listening on port ${env.port}`));

async function closeServer() {
  await pool.end();
  process.exit(0);
}
process.on("SIGTERM", closeServer);
process.on("SIGINT", closeServer);
