import React from 'react';
import { BusinessLead } from '../types';
import { X, MapPin, Globe, Phone, Mail, Star, ExternalLink, Copy, Clock, Linkedin, Twitter, Facebook, Instagram, Database, Zap } from 'lucide-react';

interface LeadDetailDrawerProps {
    lead: BusinessLead | null;
    isOpen: boolean;
    onClose: () => void;
}

const LeadDetailDrawer: React.FC<LeadDetailDrawerProps> = ({ lead, isOpen, onClose }) => {
    if (!lead) return null;

    const handleCopy = (text: string) => {
        navigator.clipboard.writeText(text);
    };

    const socials = lead.socialProfiles || {};
    const hasSocials = Object.values(socials).some(v => !!v);

    return (
        <>
            {/* Backdrop */}
            <div
                className={`fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-40 transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
                onClick={onClose}
            />

            {/* Drawer */}
            <div className={`fixed inset-y-0 right-0 w-full sm:w-[480px] bg-white dark:bg-slate-900 shadow-2xl z-50 transform transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
                <div className="h-full flex flex-col">

                    {/* Header */}
                    <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-start">
                        <div>
                            <div className="flex items-center gap-2 mb-2">
                                <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider
                  ${lead.status === 'HOT' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                                        lead.status === 'WARM' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' :
                                            'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'}`}
                                >
                                    {lead.status} Lead
                                </span>
                                <span className="text-xs text-slate-400 dark:text-slate-500">Score: {lead.score}/100</span>
                                <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-bold uppercase ${lead.dataSource === 'apify'
                                        ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20 dark:text-emerald-400'
                                        : 'bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400'
                                    }`}>
                                    {lead.dataSource === 'apify' ? <Database className="w-2.5 h-2.5" /> : <Zap className="w-2.5 h-2.5" />}
                                    {lead.dataSource === 'apify' ? 'Scraped' : 'AI'}
                                </span>
                            </div>
                            <h2 className="text-2xl font-bold text-slate-900 dark:text-white leading-tight">{lead.name}</h2>
                            <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">{lead.industry}</p>
                        </div>
                        <button onClick={onClose} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors">
                            <X className="w-5 h-5 text-slate-500" />
                        </button>
                    </div>

                    {/* Scrollable Content */}
                    <div className="flex-1 overflow-y-auto p-6 space-y-8">

                        {/* Description */}
                        {lead.description && (
                            <div className="bg-indigo-50 dark:bg-indigo-900/20 p-4 rounded-xl border border-indigo-100 dark:border-indigo-800/50">
                                <p className="text-indigo-900 dark:text-indigo-200 text-sm leading-relaxed">
                                    {lead.description}
                                </p>
                            </div>
                        )}

                        {/* Contact Grid */}
                        <div className="grid gap-4">
                            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-200 uppercase tracking-wide">Contact Details</h3>

                            <div className="flex items-center gap-3 p-3 rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
                                <div className="w-10 h-10 rounded-full bg-white dark:bg-slate-700 flex items-center justify-center shadow-sm">
                                    <Phone className="w-5 h-5 text-slate-400" />
                                </div>
                                <div className="flex-1 overflow-hidden">
                                    <div className="text-xs text-slate-400">Phone</div>
                                    <div className="font-medium text-slate-900 dark:text-slate-200 truncate">{lead.phone || 'Not available'}</div>
                                </div>
                                {lead.phone && (
                                    <button onClick={() => handleCopy(lead.phone)} className="p-2 hover:bg-slate-200 dark:hover:bg-slate-600 rounded-lg" title="Copy">
                                        <Copy className="w-4 h-4 text-slate-400" />
                                    </button>
                                )}
                            </div>

                            <div className="flex items-center gap-3 p-3 rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
                                <div className="w-10 h-10 rounded-full bg-white dark:bg-slate-700 flex items-center justify-center shadow-sm">
                                    <Mail className="w-5 h-5 text-slate-400" />
                                </div>
                                <div className="flex-1 overflow-hidden">
                                    <div className="text-xs text-slate-400">Email</div>
                                    <div className="font-medium text-slate-900 dark:text-slate-200 truncate">{lead.email || 'Not available'}</div>
                                </div>
                                {lead.email && (
                                    <button onClick={() => handleCopy(lead.email)} className="p-2 hover:bg-slate-200 dark:hover:bg-slate-600 rounded-lg" title="Copy">
                                        <Copy className="w-4 h-4 text-slate-400" />
                                    </button>
                                )}
                            </div>

                            <div className="flex items-center gap-3 p-3 rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
                                <div className="w-10 h-10 rounded-full bg-white dark:bg-slate-700 flex items-center justify-center shadow-sm">
                                    <Globe className="w-5 h-5 text-slate-400" />
                                </div>
                                <div className="flex-1 overflow-hidden">
                                    <div className="text-xs text-slate-400">Website</div>
                                    <a href={lead.website} target="_blank" rel="noreferrer" className="font-medium text-primary-600 hover:underline truncate block">
                                        {lead.website || 'Not available'}
                                    </a>
                                </div>
                                {lead.website && (
                                    <a href={lead.website} target="_blank" rel="noreferrer" className="p-2 hover:bg-slate-200 dark:hover:bg-slate-600 rounded-lg">
                                        <ExternalLink className="w-4 h-4 text-slate-400" />
                                    </a>
                                )}
                            </div>

                            {/* Full Address (Apify) */}
                            {lead.address && (
                                <div className="flex items-center gap-3 p-3 rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
                                    <div className="w-10 h-10 rounded-full bg-white dark:bg-slate-700 flex items-center justify-center shadow-sm">
                                        <MapPin className="w-5 h-5 text-slate-400" />
                                    </div>
                                    <div className="flex-1 overflow-hidden">
                                        <div className="text-xs text-slate-400">Full Address</div>
                                        <div className="font-medium text-slate-900 dark:text-slate-200 text-sm">{lead.address}</div>
                                    </div>
                                    <button onClick={() => handleCopy(lead.address!)} className="p-2 hover:bg-slate-200 dark:hover:bg-slate-600 rounded-lg" title="Copy">
                                        <Copy className="w-4 h-4 text-slate-400" />
                                    </button>
                                </div>
                            )}
                        </div>

                        {/* Social Profiles (Apify Enriched) */}
                        {hasSocials && (
                            <div className="space-y-3">
                                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-200 uppercase tracking-wide">Social Profiles</h3>
                                <div className="grid grid-cols-2 gap-3">
                                    {socials.linkedin && (
                                        <a href={socials.linkedin} target="_blank" rel="noreferrer"
                                            className="flex items-center gap-3 p-3 rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 hover:border-blue-200 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors">
                                            <Linkedin className="w-5 h-5 text-[#0077B5]" />
                                            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">LinkedIn</span>
                                        </a>
                                    )}
                                    {socials.twitter && (
                                        <a href={socials.twitter} target="_blank" rel="noreferrer"
                                            className="flex items-center gap-3 p-3 rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 hover:border-sky-200 hover:bg-sky-50 dark:hover:bg-sky-900/20 transition-colors">
                                            <Twitter className="w-5 h-5 text-[#1DA1F2]" />
                                            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Twitter / X</span>
                                        </a>
                                    )}
                                    {socials.facebook && (
                                        <a href={socials.facebook} target="_blank" rel="noreferrer"
                                            className="flex items-center gap-3 p-3 rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 hover:border-blue-200 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors">
                                            <Facebook className="w-5 h-5 text-[#1877F2]" />
                                            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Facebook</span>
                                        </a>
                                    )}
                                    {socials.instagram && (
                                        <a href={socials.instagram} target="_blank" rel="noreferrer"
                                            className="flex items-center gap-3 p-3 rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 hover:border-pink-200 hover:bg-pink-50 dark:hover:bg-pink-900/20 transition-colors">
                                            <Instagram className="w-5 h-5 text-[#E4405F]" />
                                            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Instagram</span>
                                        </a>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Opening Hours (Apify) */}
                        {lead.openingHours && (
                            <div className="space-y-3">
                                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-200 uppercase tracking-wide flex items-center gap-2">
                                    <Clock className="w-4 h-4" /> Opening Hours
                                </h3>
                                <div className="p-3 rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-sm text-slate-600 dark:text-slate-300">
                                    {lead.openingHours}
                                </div>
                            </div>
                        )}

                        {/* Map Embed */}
                        <div className="space-y-3">
                            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-200 uppercase tracking-wide flex items-center gap-2">
                                <MapPin className="w-4 h-4" /> Location
                            </h3>
                            <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 h-48 relative group">
                                <iframe
                                    width="100%"
                                    height="100%"
                                    style={{ border: 0 }}
                                    loading="lazy"
                                    allowFullScreen
                                    referrerPolicy="no-referrer-when-downgrade"
                                    src={`https://maps.google.com/maps?q=${encodeURIComponent(lead.name + ' ' + (lead.address || lead.location))}&t=&z=15&ie=UTF8&iwloc=&output=embed`}
                                    className="grayscale hover:grayscale-0 transition-all duration-500"
                                ></iframe>
                                <div className="absolute bottom-2 left-2 right-2 bg-white/90 dark:bg-slate-900/90 backdrop-blur px-3 py-2 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-300 shadow-sm">
                                    {lead.address || lead.location}
                                </div>
                            </div>
                        </div>

                    </div>

                    {/* Footer Actions */}
                    <div className="p-6 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900">
                        <a
                            href={`https://www.google.com/search?q=${encodeURIComponent(lead.name + ' ' + lead.location)}`}
                            target="_blank"
                            rel="noreferrer"
                            className="w-full flex items-center justify-center gap-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-semibold py-3 px-4 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
                        >
                            <Globe className="w-4 h-4" />
                            View on Google
                        </a>
                    </div>

                </div>
            </div>
        </>
    );
};

export default LeadDetailDrawer;
