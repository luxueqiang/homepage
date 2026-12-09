import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const output = new URL("../../public/visitor-data.json", import.meta.url);
const source = process.env.VISITOR_MAP_SOURCE || "http://127.0.0.1:4323/visitors";

try {
    const response = await fetch(source, { signal: AbortSignal.timeout(8000) });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const { realtime, history } = await response.json();
    const snapshot = {
        generatedAt: new Date().toISOString(),
        realtime: realtime ?? [],
        history: history ?? [],
    };
    writeFileSync(output, JSON.stringify(snapshot, null, 2) + "\n");
    console.log(`Visitor snapshot written to ${fileURLToPath(output)}`);
} catch (error) {
    console.warn(`Visitor snapshot not updated: ${error instanceof Error ? error.message : error}`);
}
