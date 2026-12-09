import { readFileSync } from "node:fs";
import { GoogleAuth } from "google-auth-library";

const DEFAULT_PROPERTY_ID = "437463510";

function cityKey(country, name) {
    return country + ":" + name.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().trim();
}

export function loadCities(geoNamesPath) {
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
    return cities;
}

export function createVisitorReports({
    geoNamesPath,
    propertyId = process.env.GA4_PROPERTY_ID || DEFAULT_PROPERTY_ID,
    streamId = process.env.GA4_STREAM_ID,
    credentials,
} = {}) {
    if (!geoNamesPath) {
        throw new Error("Set GEONAMES_CITIES_FILE to the path of the extracted GeoNames cities500.txt.");
    }

    const cities = loadCities(geoNamesPath);
    const auth = new GoogleAuth({
        scopes: ["https://www.googleapis.com/auth/analytics.readonly"],
        ...(credentials ? { credentials } : {}),
    });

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

    return {
        realtime: cachedReport("runRealtimeReport", {}, 60_000),
        history: cachedReport("runReport", { dateRanges: [{ startDate: "2020-01-01", endDate: "today" }] }, 3_600_000),
    };
}
