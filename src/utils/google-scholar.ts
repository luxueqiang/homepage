import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { join } from "node:path";
import type { ListingItem } from "../types";

type ScholarCitation = NonNullable<ListingItem["googleScholar"]>;
type CachedCount = { count: number; fetchedAt: number };

const cacheDirectory = ".scholar-citations";
const cacheDuration = 12 * 60 * 60 * 1000;
const requests = new Map<string, { expires: number; result: Promise<CachedCount | undefined> }>();

async function loadCount(id: string): Promise<CachedCount | undefined> {
    const file = join(cacheDirectory, encodeURIComponent(id) + ".json");
    const saved = await readFile(file, "utf8").then(JSON.parse).catch(() => undefined);
    const cached: CachedCount | undefined =
        saved && Number.isSafeInteger(saved.count) && saved.count >= 0 && Number.isFinite(saved.fetchedAt) ? saved : undefined;
    const apiKey = process.env.SERPAPI_KEY;
    if (!apiKey || (cached && Date.now() - cached.fetchedAt < cacheDuration)) return cached;

    const query = new URLSearchParams({
        engine: "google_scholar_author",
        author_id: id.split(":")[0],
        citation_id: id,
        view_op: "view_citation",
        api_key: apiKey,
    });

    let result: CachedCount;
    try {
        const response = await fetch("https://serpapi.com/search.json?" + query, {
            signal: AbortSignal.timeout(10000),
        });
        if (!response.ok) throw new Error("Citation data unavailable");
        const data = await response.json();
        const count = data?.citation?.total_citations?.cited_by?.total;
        if (!Number.isSafeInteger(count) || count < 0) throw new Error("Invalid citation count");
        result = { count, fetchedAt: Date.now() };
    } catch {
        console.warn("Google Scholar refresh failed for " + id + "; keeping the last available count.");
        return cached;
    }

    try {
        await mkdir(cacheDirectory, { recursive: true });
        const temporaryFile = file + "." + process.pid + ".tmp";
        await writeFile(temporaryFile, JSON.stringify(result));
        await rename(temporaryFile, file);
    } catch {
        console.warn("Google Scholar count was fetched, but its local cache could not be saved.");
    }
    return result;
}

export async function getGoogleScholarCount(citation: ScholarCitation) {
    let request = requests.get(citation.id);
    if (!request || request.expires <= Date.now()) {
        request = { expires: Date.now() + cacheDuration, result: loadCount(citation.id) };
        requests.set(citation.id, request);
    }
    const cached = await request.result;
    return cached && (!citation.checked_on || cached.fetchedAt >= Date.parse(citation.checked_on)) ? cached.count : citation.count;
}
