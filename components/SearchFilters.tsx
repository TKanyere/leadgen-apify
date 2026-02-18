import React, { useState, useEffect } from 'react';
import { SearchCriteria, LoadingState, SearchHistoryItem } from '../types';
import { Search, MapPin, Briefcase, Star, Hash, ListFilter, Loader2, History, Clock, Sparkles, Zap, Database } from 'lucide-react';
import { UK_CITIES, INDUSTRIES } from '../constants';
import StrategyAdvisorModal from './StrategyAdvisorModal';

interface SearchFiltersProps {
    onSearch: (criteria: SearchCriteria, mode: 'ai' | 'apify') => void;
    loadingState: LoadingState;
    progressMessage: string;
    history: SearchHistoryItem[];
    onHistoryClick: (criteria: SearchCriteria) => void;
}

const SearchFilters: React.FC<SearchFiltersProps> = ({ onSearch, loadingState, progressMessage, history, onHistoryClick }) => {
    const [criteria, setCriteria] = useState<SearchCriteria>({
        industry: '',
        location: '',
        minStars: 4.0,
        minReviews: 10,
        maxResults: 10,
    });

    const [searchMode, setSearchMode] = useState<'ai' | 'apify'>('apify');
    const [showAdvisor, setShowAdvisor] = useState(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setCriteria((prev) => ({
            ...prev,
            [name]: name === 'minStars' || name === 'minReviews' || name === 'maxResults'
                ? Number(value)
                : value,
        }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSearch(criteria, searchMode);
    };

    const handleAdvisorSelect = (industry: string) => {
        setCriteria(prev => ({ ...prev, industry }));
    };

    const isSearching = loadingState === LoadingState.SEARCHING || loadingState === LoadingState.ENRICHING;

    return (
        <div className="space-y-6">
            <StrategyAdvisorModal
                isOpen={showAdvisor}
                onClose={() => setShowAdvisor(false)}
                onSelectIndustry={handleAdvisorSelect}
            />

            <form onSubmit={handleSubmit} className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 space-y-6 transition-colors">

                {/* Search Mode Toggle */}
                <div className="flex gap-2 p-1 bg-slate-100 dark:bg-slate-900 rounded-lg">
                    <button
                        type="button"
                        onClick={() => setSearchMode('apify')}
                        className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-md text-sm font-medium transition-all ${searchMode === 'apify'
                                ? 'bg-white dark:bg-slate-700 text-emerald-700 dark:text-emerald-400 shadow-sm'
                                : 'text-slate-500 dark:text-slate-400 hover:text-slate-700'
                            }`}
                    >
                        <Database className="w-4 h-4" />
                        Deep Scrape
                    </button>
                    <button
                        type="button"
                        onClick={() => setSearchMode('ai')}
                        className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-md text-sm font-medium transition-all ${searchMode === 'ai'
                                ? 'bg-white dark:bg-slate-700 text-blue-700 dark:text-blue-400 shadow-sm'
                                : 'text-slate-500 dark:text-slate-400 hover:text-slate-700'
                            }`}
                    >
                        <Zap className="w-4 h-4" />
                        Quick AI
                    </button>
                </div>

                {/* Mode Description */}
                <div className={`text-xs p-2.5 rounded-lg border ${searchMode === 'apify'
                        ? 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-300 border-emerald-100 dark:border-emerald-800/50'
                        : 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 border-blue-100 dark:border-blue-800/50'
                    }`}>
                    {searchMode === 'apify'
                        ? '🔍 Real data from Google Maps + contact scraping. Takes 30s–5min but returns verified leads.'
                        : '⚡ AI-generated leads via Gemini. Fast (~5s) but data may be less accurate.'}
                </div>

                <div className="grid grid-cols-1 gap-4">
                    {/* Industry */}
                    <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                            <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide flex items-center gap-1.5">
                                <Briefcase className="w-3.5 h-3.5" /> Industry
                            </label>
                            <button
                                type="button"
                                onClick={() => setShowAdvisor(true)}
                                className="text-[10px] font-medium text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 flex items-center gap-1 transition-colors"
                            >
                                <Sparkles className="w-3 h-3" />
                                Strategy Advisor
                            </button>
                        </div>
                        <div className="relative">
                            <input
                                type="text"
                                name="industry"
                                list="industries-list"
                                required
                                placeholder="e.g. Plumbers, Marketing..."
                                className="w-full pl-4 pr-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all placeholder:text-slate-400"
                                value={criteria.industry}
                                onChange={handleChange}
                            />
                            <datalist id="industries-list">
                                {INDUSTRIES.map(i => <option key={i} value={i} />)}
                            </datalist>
                        </div>
                    </div>

                    {/* Location */}
                    <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5" /> Location
                        </label>
                        <div className="relative">
                            <input
                                type="text"
                                name="location"
                                list="cities-list"
                                required
                                placeholder="e.g. London, Manchester..."
                                className="w-full pl-4 pr-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all placeholder:text-slate-400"
                                value={criteria.location}
                                onChange={handleChange}
                            />
                            <datalist id="cities-list">
                                {UK_CITIES.map(c => <option key={c} value={c} />)}
                            </datalist>
                        </div>
                    </div>

                    {/* Max Results */}
                    <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide flex items-center gap-1.5">
                            <ListFilter className="w-3.5 h-3.5" /> Max Results
                        </label>
                        <select
                            name="maxResults"
                            value={criteria.maxResults}
                            onChange={handleChange}
                            className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none"
                        >
                            <option value={5}>5 leads</option>
                            <option value={10}>10 leads</option>
                            <option value={20}>20 leads</option>
                            <option value={50}>50 leads</option>
                        </select>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-100 dark:border-slate-700">
                    {/* Min Reviews */}
                    <div className="space-y-2">
                        <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide flex items-center gap-1.5 justify-between">
                            <span className="flex items-center gap-1.5"><Hash className="w-3.5 h-3.5" /> Reviews</span>
                            <span className="text-primary-600 dark:text-primary-400 font-bold">{criteria.minReviews}+</span>
                        </label>
                        <input
                            type="range"
                            name="minReviews"
                            min="0"
                            max="200"
                            step="10"
                            value={criteria.minReviews}
                            onChange={handleChange}
                            className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-primary-500"
                        />
                    </div>

                    {/* Min Stars */}
                    <div className="space-y-2">
                        <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide flex items-center gap-1.5 justify-between">
                            <span className="flex items-center gap-1.5"><Star className="w-3.5 h-3.5" /> Rating</span>
                            <span className="text-primary-600 dark:text-primary-400 font-bold">{criteria.minStars.toFixed(1)}+</span>
                        </label>
                        <input
                            type="range"
                            name="minStars"
                            min="0"
                            max="5"
                            step="0.5"
                            value={criteria.minStars}
                            onChange={handleChange}
                            className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-primary-500"
                        />
                    </div>
                </div>

                <div className="pt-2">
                    <button
                        type="submit"
                        disabled={isSearching}
                        className={`w-full flex items-center justify-center gap-2 py-3 px-6 rounded-lg font-semibold text-white shadow-lg transition-all
              ${isSearching
                                ? 'bg-primary-400 cursor-not-allowed'
                                : searchMode === 'apify'
                                    ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-500/30 hover:scale-[1.01] active:scale-[0.99]'
                                    : 'bg-primary-600 hover:bg-primary-700 shadow-primary-500/30 hover:scale-[1.01] active:scale-[0.99]'
                            }
            `}
                    >
                        {isSearching ? (
                            <>
                                <Loader2 className="w-5 h-5 animate-spin" />
                                Searching...
                            </>
                        ) : (
                            <>
                                {searchMode === 'apify' ? <Database className="w-5 h-5" /> : <Zap className="w-5 h-5" />}
                                {searchMode === 'apify' ? 'Deep Scrape Leads' : 'Quick Find Leads'}
                            </>
                        )}
                    </button>
                </div>

                {/* Real-time Progress Indicator */}
                {isSearching && (
                    <div className={`p-3 rounded-lg border flex items-center gap-3 animate-in fade-in slide-in-from-top-2 duration-300 ${searchMode === 'apify'
                            ? 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-100 dark:border-emerald-800/50'
                            : 'bg-primary-50 dark:bg-primary-900/20 border-primary-100 dark:border-primary-800/50'
                        }`}>
                        <div className={`w-2 h-2 rounded-full animate-pulse ${searchMode === 'apify' ? 'bg-emerald-500' : 'bg-primary-500'
                            }`}></div>
                        <p className={`text-xs font-medium ${searchMode === 'apify'
                                ? 'text-emerald-700 dark:text-emerald-300'
                                : 'text-primary-700 dark:text-primary-300'
                            }`}>
                            {progressMessage}
                        </p>
                    </div>
                )}
            </form>

            {/* History */}
            {history.length > 0 && (
                <div className="bg-white dark:bg-slate-800 p-4 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
                    <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-3 flex items-center gap-2">
                        <History className="w-4 h-4" /> Recent Searches
                    </h4>
                    <div className="space-y-2">
                        {history.slice(0, 5).map((item, idx) => (
                            <button
                                key={idx}
                                onClick={() => {
                                    setCriteria(item.criteria);
                                    onHistoryClick(item.criteria);
                                }}
                                className="w-full text-left p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 group transition-colors flex items-center justify-between"
                            >
                                <div>
                                    <div className="font-medium text-sm text-slate-700 dark:text-slate-300 group-hover:text-primary-600 dark:group-hover:text-primary-400">
                                        {item.criteria.industry}
                                    </div>
                                    <div className="text-xs text-slate-400">{item.criteria.location}</div>
                                </div>
                                <Clock className="w-3 h-3 text-slate-300 group-hover:text-primary-400" />
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default SearchFilters;
