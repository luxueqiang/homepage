export interface DisplayMeta {
    label?: string;
    value: string;
    datetime?: string;
}

export interface DisplayLink {
    href: string;
    label: string;
}

export interface ListingItem {
    title: string;
    description?: string;
    date?: string;
    authors?: string;
    correspondingAuthor?: string;
    isJournal?: boolean;
    extraInput?: string;
    tags: string[];
    externalUrl?: string;
    doi?: string;
    googleScholar?: { id: string; count?: number; checked_on?: string };
    image?: string;
}

export interface DetailItem extends ListingItem {
    backHref: string;
}
