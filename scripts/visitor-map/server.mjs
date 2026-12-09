import { createServer } from "node:http";
import { createVisitorReports } from "./ga.mjs";

const { realtime, history } = createVisitorReports({
    geoNamesPath: process.env.GEONAMES_CITIES_FILE,
});

createServer(async (request, response) => {
    if (request.method !== "GET" || request.url !== "/visitors") {
        response.writeHead(404).end();
        return;
    }
    response.setHeader("Access-Control-Allow-Origin", "*");
    response.setHeader("Content-Type", "application/json; charset=utf-8");
    const [live, past] = await Promise.allSettled([realtime(), history()]);
    const unavailable = live.status === "rejected" && past.status === "rejected";
    response.setHeader("Cache-Control", unavailable ? "no-store" : "public, max-age=60");
    response.writeHead(unavailable ? 503 : 200).end(JSON.stringify({
        realtime: live.status === "fulfilled" ? live.value : null,
        history: past.status === "fulfilled" ? past.value : null,
    }));
}).listen(Number(process.env.PORT || 4323), process.env.HOST || "127.0.0.1");
