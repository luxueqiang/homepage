import { randomBytes } from "node:crypto";
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { fileURLToPath } from "node:url";

const data = new URL("../../.waline/", import.meta.url);
const database = new URL("waline.sqlite", data);
const jwtSecret = new URL("jwt-secret", data);
const host = "127.0.0.1";
const port = 8360;

mkdirSync(data, { recursive: true, mode: 0o700 });
if (!existsSync(database)) {
    copyFileSync(new URL("./waline-template.sqlite", import.meta.url), database);
}
if (!existsSync(jwtSecret)) {
    writeFileSync(jwtSecret, randomBytes(32).toString("hex"), { mode: 0o600 });
}

Object.assign(process.env, {
    SQLITE_PATH: fileURLToPath(data),
    JWT_TOKEN: readFileSync(jwtSecret, "utf8"),
    SITE_NAME: "Local academic blog",
    SITE_URL: "http://127.0.0.1:4321",
    SERVER_URL: `http://${host}:${port}`,
    SECURE_DOMAINS: "localhost,127.0.0.1",
    DISABLE_REGION: "true",
    DISABLE_USERAGENT: "true",
    AKISMET_KEY: "false",
});

const { default: Waline } = await import("@waline/vercel");
const handle = Waline({ env: "production" });

createServer(handle).listen(port, host, () => {
    console.log(`Local comments: http://${host}:${port}`);
});
