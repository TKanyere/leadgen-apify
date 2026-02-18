import React from 'react';
import { BusinessLead } from '../types';
import { Star, Globe, Phone, Mail, MapPin, CheckSquare, Square, Database, Zap, Linkedin, Twitter, Facebook, Instagram } from 'lucide-react';

interface LeadTableProps {
    leads: BusinessLead[];
    selectedIds: Set<string>;
    onToggleSelect: (id: string) => void;
    onToggleAll: () => void;
    onLeadClick: (lead: BusinessLead) => void;
}

const SocialIcon: React.FC<{ url: string; platform: string }> = ({ url, platform }) => {
    const icons: Record<string, React.ReactNode> = {
        linkedin: <Linkedin className="w-3.5 h-3.5" />,
        twitter: <Twitter className="w-3.5 h-3.5" />,
        facebook: <Facebook className="w-3.5 h-3.5" />,
        instagram: <Instagram className="w-3.5 h-3.5" />,
    };

    return (
        <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400 hover:bg-primary-50 dark:hover:bg-primary-900/30 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
            title={platform}
            onClick={(e) => e.stopPropagation()}
        >
            {icons[platform] || <Globe className="w-3.5 h-3.5" />}
        </a>
    );
};

const LeadTable: React.FC<LeadTableProps> = ({ leads, selectedIds, onToggleSelect, onToggleAll, onLeadClick }) => {
    if (leads.length === 0) {
        return (
            <div className="text-center py-20 bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-100 dark:border-slate-700 transition-colors">
                <div className="bg-slate-50 dark:bg-slate-700 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Star className="w-8 h-8 text-slate-300 dark:text-slate-500" />
                </div>
                <h3 className="text-lg font-medium text-slate-900 dark:text-white">No leads found yet</h3>
                <p className="text-slate-500 dark:text-slate-400 max-w-sm mx-auto mt-2">
                    Start a search to find business leads matching your criteria in the UK.
                </p>
            </div>
        );
    }

    const allSelected = leads.length > 0 && selectedIds.size === leads.length;

    return (
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden flex flex-col h-full transition-colors">
            <div className="overflow-x-auto custom-scrollbar flex-1">
                <table className="w-full text-left border-collapse">
                    <thead className="bg-slate-50 dark:bg-slate-900/50 sticky top-0 z-10 shadow-sm">
                        <tr>
                            <th className="py-4 px-4 w-12 text-center">
                                <button
                                    onClick={onToggleAll}
                                    className="text-slate-400 hover:text-primary-600 transition-colors"
                                >
                                    {allSelected ? <CheckSquare className="w-5 h-5" /> : <Square className="w-5 h-5" />}
                                </button>
                            </th>
                            <th className="py-4 px-4 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider w-64">Business</th>
                            <th className="py-4 px-4 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider w-24">Status</th>
                            <th className="py-4 px-4 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider w-40">Location</th>
                            <th className="py-4 px-4 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider w-32">Rating</th>
                            <th className="py-4 px-4 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider w-56">Contact</th>
                            <th className="py-4 px-4 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider w-40">Links</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                        {leads.map((lead) => {
                            const isSelected = selectedIds.has(lead.id);
                            return (
                                <tr
                                    key={lead.id}
                                    className={`group transition-colors cursor-pointer ${isSelected ? 'bg-primary-50/50 dark:bg-primary-900/20' : 'hover:bg-slate-50 dark:hover:bg-slate-700/50'}`}
                                    onClick={() => onLeadClick(lead)}
                                >
                                    <td className="py-4 px-4 align-top text-center" onClick={(e) => { e.stopPropagation(); onToggleSelect(lead.id); }}>
                                        <button className={`transition-colors ${isSelected ? 'text-primary-600' : 'text-slate-300 dark:text-slate-600 group-hover:text-slate-400'}`}>
                                            {isSelected ? <CheckSquare className="w-5 h-5" /> : <Square className="w-5 h-5" />}
                                        </button>
                                    </td>
                                    <td className="py-4 px-4 align-top">
                                        <div className="flex items-center gap-2">
                                            <div className="font-semibold text-slate-900 dark:text-slate-100">{lead.name}</div>
                                            <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wide ${lead.dataSource === 'apify'
                                                    ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20 dark:text-emerald-400'
                                                    : 'bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400'
                                                }`}>
                                                {lead.dataSource === 'apify' ? <Database className="w-2.5 h-2.5" /> : <Zap className="w-2.5 h-2.5" />}
                                                {lead.dataSource === 'apify' ? 'Scraped' : 'AI'}
                                            </span>
                                        </div>
                                        <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">{lead.industry}</div>
                                    </td>
                                    <td className="py-4 px-4 align-top">
                                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide border
                      ${lead.status === 'HOT' ? 'bg-green-50 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800' :
                                                lead.status === 'WARM' ? 'bg-yellow-50 text-yellow-700 border-yellow-200 dark:bg-yellow-900/20 dark:text-yellow-400 dark:border-yellow-800' :
                                                    'bg-slate-50 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700'}`}
                                        >
                                            {lead.status}
                                        </span>
                                    </td>
                                    <td className="py-4 px-4 align-top">
                                        <div className="flex items-start gap-2">
                                            <MapPin className="w-3.5 h-3.5 text-slate-400 mt-0.5 flex-shrink-0" />
                                            <span className="text-sm text-slate-600 dark:text-slate-300">{lead.location}</span>
                                        </div>
                                    </td>
                                    <td className="py-4 px-4 align-top">
                                        <div className="flex items-center gap-1.5">
                                            <span className="font-bold text-slate-900 dark:text-slate-100 text-sm">{lead.rating}</span>
                                            <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                                            <span className="text-xs text-slate-400">({lead.reviewCount})</span>
                                        </div>
                                    </td>
                                    <td className="py-4 px-4 align-top" onClick={(e) => e.stopPropagation()}>
                                        <div className="space-y-1.5">
                                            {lead.phone && (
                                                <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                                                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                                                    <span className="select-all">{lead.phone}</span>
                                                </div>
                                            )}
                                            {lead.email ? (
                                                <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                                                    <Mail className="w-3.5 h-3.5 text-slate-400" />
                                                    <a href={`mailto:${lead.email}`} className="hover:text-primary-600 truncate max-w-[150px]">
                                                        {lead.email}
                                                    </a>
                                                </div>
                                            ) : (
                                                <div className="flex items-center gap-2 text-xs text-slate-300 dark:text-slate-600 italic">
                                                    <Mail className="w-3.5 h-3.5" />
                                                    <span>No email</span>
                                                </div>
                                            )}
                                        </div>
                                    </td>
                                    <td className="py-4 px-4 align-top" onClick={(e) => e.stopPropagation()}>
                                        <div className="flex items-center gap-1.5 flex-wrap">
                                            {lead.website && (
                                                <a
                                                    href={lead.website}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 hover:bg-primary-100 dark:hover:bg-primary-900/50 transition-colors"
                                                    title="Visit Website"
                                                >
                                                    <Globe className="w-3.5 h-3.5" />
                                                </a>
                                            )}
                                            {lead.socialProfiles?.linkedin && <SocialIcon url={lead.socialProfiles.linkedin} platform="linkedin" />}
                                            {lead.socialProfiles?.twitter && <SocialIcon url={lead.socialProfiles.twitter} platform="twitter" />}
                                            {lead.socialProfiles?.facebook && <SocialIcon url={lead.socialProfiles.facebook} platform="facebook" />}
                                            {lead.socialProfiles?.instagram && <SocialIcon url={lead.socialProfiles.instagram} platform="instagram" />}
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
            <div className="bg-slate-50 dark:bg-slate-900 py-3 px-6 border-t border-slate-200 dark:border-slate-700 text-xs text-slate-500 dark:text-slate-400 flex justify-between items-center">
                <span>Showing {leads.length} results</span>
                <span>
                    {leads.some(l => l.dataSource === 'apify')
                        ? '🟢 Real scraped data from Apify'
                        : '⚡ AI-Generated Data • Verify before use'}
                </span>
            </div>
        </div>
    );
};

export default LeadTable;
