import { GoogleGenAI, Type } from "@google/genai";
import { SearchCriteria, BusinessLead, LeadStatus, TargetingSuggestion } from "../types";

const getClient = () => {
    const apiKey = __GEMINI_KEY__;
    if (!apiKey) {
        throw new Error("Gemini key is missing. Set GEMINI_KEY in your environment variables.");
    }
    return new GoogleGenAI({ apiKey });
};

// Helper to calculate score and status (used for AI-only mode)
const enrichLead = (lead: any): BusinessLead => {
    const rating = lead.rating || 0;
    const reviews = lead.reviewCount || 0;

    const ratingScore = (rating / 5) * 50;
    const reviewScore = Math.min(reviews, 100) / 2;
    const totalScore = Math.round(ratingScore + reviewScore);

    let status: LeadStatus = 'COLD';
    if (totalScore >= 80) status = 'HOT';
    else if (totalScore >= 50) status = 'WARM';

    return {
        ...lead,
        id: crypto.randomUUID(),
        score: totalScore,
        status,
        dataSource: 'ai' as const,
    };
};

/**
 * AI-only mode: Quick search using Gemini with Google Search grounding
 * Returns AI-generated leads (fast but less accurate)
 */
export const fetchLeadsAI = async (criteria: SearchCriteria): Promise<BusinessLead[]> => {
    const ai = getClient();
    const model = "gemini-2.5-flash";

    const prompt = `
    Find ${criteria.maxResults} real businesses in ${criteria.location} (UK) that match the industry "${criteria.industry}".
    They MUST have at least ${criteria.minStars} stars and ${criteria.minReviews} reviews.
    
    For each business, use Google Search to find:
    1. Official Name
    2. Exact Location/Address
    3. Website URL
    4. Phone Number
    5. Public Email (try hard to find this via their contact page)
    6. A short 1-sentence description.
    
    If contact info isn't found, return empty string.
    Return ONLY a raw JSON array, no markdown fences. Each object should have: name, industry, location, rating, reviewCount, phone, email, website, description.
  `;

    try {
        const response = await ai.models.generateContent({
            model: model,
            contents: prompt,
            config: {
                tools: [{ googleSearch: {} }],
            }
        });

        let jsonText = response.text || '';
        // Strip markdown code fences if present
        jsonText = jsonText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
        if (!jsonText) return [];

        const rawLeads = JSON.parse(jsonText);
        return rawLeads.map((l: any) => enrichLead({ ...l, industry: criteria.industry }));
    } catch (error) {
        console.error("Gemini API Error:", error);
        throw error;
    }
};

export const generateEmailDraft = async (leads: BusinessLead[]): Promise<string> => {
    const ai = getClient();
    const model = "gemini-2.5-flash";

    const companyNames = leads.map(l => l.name).join(", ");
    const industry = leads[0]?.industry || "business";

    const prompt = `
    Write a cold outreach email template for these UK companies: ${companyNames}.
    They are in the ${industry} industry.
    
    The email should be professional, concise (under 150 words), and offer a partnership or service.
    Use placeholders like [My Company] and [Name].
    Return only the email subject and body.
  `;

    const response = await ai.models.generateContent({
        model,
        contents: prompt
    });

    return response.text || "Could not generate draft.";
};

export const getTargetingSuggestions = async (businessType: string, benefit: string): Promise<TargetingSuggestion[]> => {
    const ai = getClient();
    const model = "gemini-2.5-flash";

    const prompt = `
    I run a business described as: "${businessType}".
    The main benefit we provide is: "${benefit}".
    
    Suggest 5 specific B2B industries or niches in the UK that would be high-probability targets for my services.
    Explain why for each.
    
    Return a strictly valid JSON array matching the schema.
  `;

    try {
        const response = await ai.models.generateContent({
            model,
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            industry: { type: Type.STRING, description: "The name of the target industry" },
                            reason: { type: Type.STRING, description: "Why this is a good target" }
                        },
                        required: ["industry", "reason"]
                    }
                }
            }
        });

        const jsonText = response.text;
        if (!jsonText) return [];
        return JSON.parse(jsonText) as TargetingSuggestion[];
    } catch (error) {
        console.error("Strategy Advisor Error:", error);
        return [];
    }
};
