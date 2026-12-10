// Major-category tiers from the 2025 CAS and 2026 Xinrui editions.
export const journalRankings: Record<string, { casTier: number; casTop: boolean; xinruiTier: number; xinruiTop: boolean }> = {
    // https://www.ablesci.com/journal/detail?id=596OVD
    "Water Resources Research": { casTier: 2, casTop: true, xinruiTier: 2, xinruiTop: true },
    // https://www.scholay.com/journal/1829/engineering-geology
    "Engineering Geology": { casTier: 1, casTop: true, xinruiTier: 1, xinruiTop: true },
    // https://www.ablesci.com/journal/detail?id=Dl3j95
    "Journal of Geophysical Research: Earth Surface": { casTier: 2, casTop: false, xinruiTier: 2, xinruiTop: true },
    // https://www.ablesci.com/journal/detail?id=DMlxM5
    "Journal of Mountain Science": { casTier: 4, casTop: false, xinruiTier: 3, xinruiTop: false },
};
