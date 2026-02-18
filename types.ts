export interface SearchCriteria {
    industry: string;
    location: string;
    minStars: number;
    minReviews: number;
    maxResults: number;
}

export type LeadStatus = 'HOT' | 'WARM' | 'COLD';
export type DataSource = 'apify' | 'ai';

export interface SocialProfiles {
    linkedin?: string;
    twitter?: string;
    facebook?: string;
    instagram?: string;
    youtube?: string;
}

export interface BusinessLead {
    id: string;
    name: string;
    industry: string;
    location: string;
    rating: number;
    reviewCount: number;
    phone: string;
    email: string;
    website: string;
    description: string;
    score: number;
    status: LeadStatus;
    dataSource: DataSource;
    // Apify-enriched fields
    address?: string;
    socialProfiles?: SocialProfiles;
    openingHours?: string;
    categoryName?: string;
}

export interface SavedList {
    id: string;
    name: string;
    date: string;
    leads: BusinessLead[];
}

export enum LoadingState {
    IDLE = 'IDLE',
    SEARCHING = 'SEARCHING',
    ENRICHING = 'ENRICHING',
    COMPLETE = 'COMPLETE',
    ERROR = 'ERROR',
}

export interface SearchHistoryItem {
    timestamp: number;
    criteria: SearchCriteria;
}

export interface TargetingSuggestion {
    industry: string;
    reason: string;
}
