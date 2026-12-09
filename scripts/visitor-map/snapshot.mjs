import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const output = new URL("../../public/visitor-data.json", import.meta.url);
const source = process.env.VISITOR_MAP_SOURCE;
const geoNamesPath = process.env.GEONAMES_CITIES_FILE;
const serviceAccountJson = process.env.GOOGLE_SERVICE_ACCOUNT_JSON;

async function fromVisitorService() {
    const response = await fetch(source || "http://127.0.0.1:4323/visitors", { signal: AbortSignal.timeout(8000) });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return response.json();
}

async function fromGoogleAnalytics() {
    const { createVisitorReports } = await import("./ga.mjs");
    const credentials = serviceAccountJson ? JSON.parse(serviceAccountJson) : undefined;
    const reports = createVisitorReports({ geoNamesPath, credentials });
    const [live, past] = await Promise.allSettled([reports.realtime(), reports.history()]);
    if (live.status === "rejected" && past.status === "rejected") {
        throw live.reason instanceof Error ? live.reason : new Error(String(live.reason));
    }
    return {
        realtime: live.status === "fulfilled" ? live.value : null,
        history: past.status === "fulfilled" ? past.value : null,
    };
}

function hasSameData(previous, next) {
    return Boolean(previous) &&
        JSON.stringify(previous.realtime ?? []) === JSON.stringify(next.realtime) &&
        JSON.stringify(previous.history ?? []) === JSON.stringify(next.history);
}

const useGoogleAnalytics = !source && Boolean(
    geoNamesPath && (serviceAccountJson || process.env.GOOGLE_APPLICATION_CREDENTIALS),
);

try {
    console.log(useGoogleAnalytics
        ? "Generating visitor snapshot from Google Analytics..."
        : "Generating visitor snapshot from the local service...");
    const data = useGoogleAnalytics ? await fromGoogleAnalytics() : await fromVisitorService();
    const next = { realtime: data.realtime ?? [], history: data.history ?? [] };
    const previous = existsSync(output) ? JSON.parse(readFileSync(output, "utf8")) : null;

    if (hasSameData(previous, next)) {
        console.log("Visitor data unchanged; snapshot left as is.");
    } else {
        const snapshot = { generatedAt: new Date().toISOString(), ...next };
        writeFileSync(output, JSON.stringify(snapshot, null, 2) + "\n");
        console.log(`Visitor snapshot written to ${fileURLToPath(output)}`);
    }
} catch (error) {
    console.warn(`Visitor snapshot not updated: ${error instanceof Error ? error.message : error}`);
    if (process.env.CI) process.exitCode = 1;
}
