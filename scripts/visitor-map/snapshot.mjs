import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const output = new URL("../../public/visitor-data.json", import.meta.url);
const source = process.env.VISITOR_MAP_SOURCE;
const geoNamesPath = process.env.GEONAMES_CITIES_FILE;

async function fromVisitorService() {
    const response = await fetch(source || "http://127.0.0.1:4323/visitors", { signal: AbortSignal.timeout(8000) });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return response.json();
}

async function fetchReport(report) {
    try {
        return await report();
    } catch (error) {
        if (error.name !== "TimeoutError" && !/timeout|timed out/i.test(error.message)) throw error;
        console.warn("Google Analytics report timed out. Retrying once.");
        return report();
    }
}

async function fromGoogleAnalytics() {
    const { createVisitorReports } = await import("./ga.mjs");
    const reports = createVisitorReports({ geoNamesPath, timeoutMs: 30_000 });
    const [realtime, history] = await Promise.all([fetchReport(reports.realtime), fetchReport(reports.history)]);
    return { realtime, history };
}

const useGoogleAnalytics = !source && Boolean(
    geoNamesPath && process.env.GOOGLE_APPLICATION_CREDENTIALS,
);

try {
    console.log(useGoogleAnalytics
        ? "Generating visitor snapshot from Google Analytics..."
        : "Generating visitor snapshot from the local service...");
    const { realtime, history } = useGoogleAnalytics ? await fromGoogleAnalytics() : await fromVisitorService();
    if (!Array.isArray(realtime) || !Array.isArray(history) || history.length === 0) {
        throw new Error("Visitor report incomplete or missing historical cities; retaining the previous snapshot.");
    }
    // The timestamp records the last successful refresh, even when counts are unchanged.
    const snapshot = { generatedAt: new Date().toISOString(), realtime, history };
    writeFileSync(output, JSON.stringify(snapshot, null, 2) + "\n");
    console.log(`Visitor snapshot written to ${fileURLToPath(output)}`);
} catch (error) {
    console.warn(`Visitor snapshot not updated: ${error instanceof Error ? error.message : error}`);
    if (process.env.CI) process.exitCode = 1;
}
