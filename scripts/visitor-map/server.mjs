import { readFileSync } from "node:fs";
import { createServer } from "node:http";
import { GoogleAuth } from "google-auth-library";

const propertyId = "437463510";
const streamId = process.env.GA4_STREAM_ID;
const auth = new GoogleAuth({ scopes: ["https://www.googleapis.com/auth/analytics.readonly"] });
const geoNamesPath = process.env.GEONAMES_CITIES_FILE;

if (!geoNamesPath) {
    throw new Error("Set GEONAMES_CITIES_FILE to the path of the extracted GeoNames cities500.txt.");
}

const cityKey = (country, name) => country + ":" + name.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().trim();
const cities = new Map();
for (const line of readFileSync(geoNamesPath, "utf8").split("\n")) {
    const [, name, asciiName, , latitude, longitude, , , country, , , , , , population] = line.split("\t");
    if (!country || !name) continue;
    const place = { latitude: Number(latitude), longitude: Number(longitude), population: Number(population) };
    for (const label of [name, asciiName]) {
        const key = cityKey(country, label);
        if ((cities.get(key)?.population ?? -1) < place.population) cities.set(key, place);
    }
}

function cachedReport(method, options, lifetime) {
    let expires = 0;
    let pending;
    return () => {
        if (!pending || expires <= Date.now()) {
            expires = Date.now() + lifetime;
            const request = auth.request({
                url: "https://analyticsdata.googleapis.com/v1beta/properties/" + propertyId + ":" + method,
                method: "POST",
                timeout: 10000,
                data: {
                    dimensions: [{ name: "city" }, { name: "countryId" }],
                    metrics: [{ name: "activeUsers" }],
                    limit: 100000,
                    ...(streamId && {
                        dimensionFilter: {
                            filter: { fieldName: "streamId", stringFilter: { matchType: "EXACT", value: streamId } },
                        },
                    }),
                    ...options,
                },
            }).then(({ data }) => (data.rows ?? []).flatMap(({ dimensionValues, metricValues }) => {
                const [name, country] = dimensionValues.map(({ value }) => value);
                const count = Number(metricValues[0].value);
                if (!name || name === "(not set)" || !/^[A-Z]{2}$/.test(country) || count <= 0) return [];
                const place = cities.get(cityKey(country, name));
                return [{ name, country, count, latitude: place?.latitude, longitude: place?.longitude }];
            }));
            pending = request;
            request.catch(() => { if (pending === request) pending = undefined; });
        }
        return pending;
    };
}

const realtime = cachedReport("runRealtimeReport", {}, 60_000);
const history = cachedReport("runReport", { dateRanges: [{ startDate: "2020-01-01", endDate: "today" }] }, 3_600_000);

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
