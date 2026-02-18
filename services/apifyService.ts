import { SearchCriteria, BusinessLead, LeadStatus, SocialProfiles } from '../types';

const APIFY_BASE_URL = 'https://api.apify.com/v2';

// Actor from user's MCP config
const LEADS_FINDER_ACTOR = 'code_crafter/leads-finder';

const getToken = (): string => {
    const token = __APIFY_TOKEN__;
    if (!token) {
        throw new Error('Apify token is missing. Set APIFY_TOKEN in your environment variables.');
    }
    return token;
};

// Score & classify leads based on real data
const scoreLead = (lead: Partial<BusinessLead>): { score: number; status: LeadStatus } => {
    const hasEmail = lead.email ? 25 : 0;
    const hasPhone = lead.phone ? 20 : 0;
    const hasWebsite = lead.website ? 10 : 0;
    const hasLinkedIn = lead.socialProfiles?.linkedin ? 15 : 0;
    const hasDescription = lead.description ? 5 : 0;
    const hasLocation = lead.location ? 5 : 0;
    const ratingBonus = Math.min((lead.rating || 0) / 5 * 20, 20);

    const totalScore = Math.round(hasEmail + hasPhone + hasWebsite + hasLinkedIn + hasDescription + hasLocation + ratingBonus);

    let status: LeadStatus = 'COLD';
    if (totalScore >= 70) status = 'HOT';
    else if (totalScore >= 40) status = 'WARM';

    return { score: Math.min(totalScore, 100), status };
};

/**
 * Search for leads using Apify's code_crafter/leads-finder actor.
 * This actor finds B2B contacts with verified emails, phone numbers,
 * LinkedIn URLs, and company info — similar to Apollo.io.
 */
export const searchLeadsApify = async (
    criteria: SearchCriteria,
    onProgress?: (msg: string) => void
): Promise<BusinessLead[]> => {
    const token = getToken();

    onProgress?.('Starting Apify Leads Finder...');

    // Build input for code_crafter/leads-finder
    const input: Record<string, any> = {
        fetch_count: criteria.maxResults,
        file_name: `${criteria.industry}_${criteria.location}`,
        email_status: ['validated'],
    };

    // Set location - the actor supports Location (region/country/state) or City
    if (criteria.location) {
        input.City = [criteria.location];
    }

    // Set industry filter
    if (criteria.industry) {
        input.Industry = [criteria.industry];
    }

    // Start the actor run
    const startResponse = await fetch(
        `${APIFY_BASE_URL}/acts/${encodeURIComponent(LEADS_FINDER_ACTOR)}/runs?token=${token}`,
        {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(input),
        }
    );

    if (!startResponse.ok) {
        const errText = await startResponse.text();
        throw new Error(`Apify Leads Finder failed to start: ${startResponse.status} - ${errText}`);
    }

    const runData = await startResponse.json();
    const runId = runData.data.id;

    onProgress?.('Searching for leads...');

    // Poll for completion (max 5 minutes)
    const maxWait = 300000;
    const pollInterval = 3000;
    let elapsed = 0;

    while (elapsed < maxWait) {
        await new Promise(resolve => setTimeout(resolve, pollInterval));
        elapsed += pollInterval;

        const statusResponse = await fetch(
            `${APIFY_BASE_URL}/actor-runs/${runId}?token=${token}`
        );
        const statusData = await statusResponse.json();
        const runStatus = statusData.data.status;

        if (runStatus === 'SUCCEEDED') {
            onProgress?.('Leads found! Processing results...');
            break;
        } else if (runStatus === 'FAILED' || runStatus === 'ABORTED' || runStatus === 'TIMED-OUT') {
            throw new Error(`Apify Leads Finder ${runStatus}. Check actor logs in your Apify Console.`);
        }

        const secs = Math.round(elapsed / 1000);
        onProgress?.(`Finding leads... (${secs}s elapsed)`);
    }

    if (elapsed >= maxWait) {
        throw new Error('Apify search timed out after 5 minutes. Try with fewer results.');
    }

    // Fetch the dataset items
    const datasetId = runData.data.defaultDatasetId;
    const itemsResponse = await fetch(
        `${APIFY_BASE_URL}/datasets/${datasetId}/items?token=${token}&format=json&limit=${criteria.maxResults}`
    );

    if (!itemsResponse.ok) {
        throw new Error('Failed to fetch scrape results from Apify dataset.');
    }

    const rawItems: any[] = await itemsResponse.json();

    onProgress?.(`Processing ${rawItems.length} leads...`);

    // Map code_crafter/leads-finder output to our BusinessLead format
    return rawItems.map((item: any) => {
        const socialProfiles: SocialProfiles = {};
        if (item.linkedin) socialProfiles.linkedin = item.linkedin;
        if (item.company_linkedin) socialProfiles.linkedin = socialProfiles.linkedin || item.company_linkedin;
        if (item.twitter) socialProfiles.twitter = item.twitter;
        if (item.facebook) socialProfiles.facebook = item.facebook;

        const lead: Partial<BusinessLead> = {
            id: crypto.randomUUID(),
            name: item.full_name || `${item.first_name || ''} ${item.last_name || ''}`.trim() || item.company_name || 'Unknown',
            industry: item.industry || criteria.industry,
            location: [item.city, item.state, item.country].filter(Boolean).join(', ') || criteria.location,
            rating: 0, // Leads Finder doesn't provide ratings
            reviewCount: 0,
            phone: item.mobile_number || item.phone || '',
            email: item.email || item.personal_email || '',
            website: item.company_website || '',
            description: [
                item.headline || item.job_title || '',
                item.company_name ? `at ${item.company_name}` : '',
            ].filter(Boolean).join(' ') || '',
            address: [item.city, item.state, item.country].filter(Boolean).join(', '),
            categoryName: item.industry || criteria.industry,
            socialProfiles,
            dataSource: 'apify' as const,
        };

        const { score, status } = scoreLead(lead);
        return { ...lead, score, status } as BusinessLead;
    });
};
