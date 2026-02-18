import React, { useState } from 'react';
import { TargetingSuggestion } from '../types';
import { getTargetingSuggestions } from '../services/geminiService';
import { Sparkles, ArrowRight, Lightbulb, X, Loader2 } from 'lucide-react';

interface StrategyAdvisorModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSelectIndustry: (industry: string) => void;
}

const StrategyAdvisorModal: React.FC<StrategyAdvisorModalProps> = ({ isOpen, onClose, onSelectIndustry }) => {
    const [businessType, setBusinessType] = useState('');
    const [benefit, setBenefit] = useState('');
    const [suggestions, setSuggestions] = useState<TargetingSuggestion[]>([]);
    const [loading, setLoading] = useState(false);

    if (!isOpen) return null;

    const handleAnalyze = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!businessType || !benefit) return;

        setLoading(true);
        setSuggestions([]);
        try {
            const results = await getTargetingSuggestions(businessType, benefit);
            setSuggestions(results);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden border border-slate-200 dark:border-slate-700 flex flex-col max-h-[90vh]">

                {/* Header */}
                <div className="bg-indigo-600 p-6 text-white relative">
                    <button
                        onClick={onClose}
                        className="absolute top-4 right-4 p-2 bg-white/10 hover:bg-white/20 rounded-full transition-colors"
                    >
                        <X className="w-5 h-5" />
                    </button>
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-white/20 rounded-lg">
                            <Sparkles className="w-6 h-6" />
                        </div>
                        <h2 className="text-xl font-bold">AI Strategy Advisor</h2>
                    </div>
                    <p className="text-indigo-100 text-sm">
                        Tell us about your business, and we'll identify your best B2B targets in the UK.
                    </p>
                </div>

                {/* Body */}
                <div className="p-6 overflow-y-auto custom-scrollbar">
                    <form onSubmit={handleAnalyze} className="space-y-4">
                        <div>
                            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-1.5">
                                What is your business?
                            </label>
                            <input
                                type="text"
                                value={businessType}
                                onChange={(e) => setBusinessType(e.target.value)}
                                placeholder="e.g. Commercial Cleaning Agency"
                                className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-slate-900 dark:text-white"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-1.5">
                                What is your main benefit?
                            </label>
                            <input
                                type="text"
                                value={benefit}
                                onChange={(e) => setBenefit(e.target.value)}
                                placeholder="e.g. We save companies time on admin"
                                className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-slate-900 dark:text-white"
                            />
                        </div>
                        <button
                            type="submit"
                            disabled={loading || !businessType || !benefit}
                            className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-semibold rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/20"
                        >
                            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Lightbulb className="w-5 h-5" />}
                            {loading ? 'Analyzing Market...' : 'Find Target Industries'}
                        </button>
                    </form>

                    {/* Results */}
                    {suggestions.length > 0 && (
                        <div className="mt-8 space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
                            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-700 pb-2">
                                <ArrowRight className="w-4 h-4 text-indigo-500" />
                                Recommended Targets
                            </div>
                            <div className="space-y-3">
                                {suggestions.map((s, idx) => (
                                    <div
                                        key={idx}
                                        className="group p-4 bg-slate-50 dark:bg-slate-700/50 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 border border-slate-200 dark:border-slate-700 hover:border-indigo-200 dark:hover:border-indigo-800 rounded-xl transition-all cursor-pointer"
                                        onClick={() => {
                                            onSelectIndustry(s.industry);
                                            onClose();
                                        }}
                                    >
                                        <div className="flex justify-between items-start gap-4">
                                            <div>
                                                <h4 className="font-bold text-slate-800 dark:text-slate-200 group-hover:text-indigo-700 dark:group-hover:text-indigo-300">
                                                    {s.industry}
                                                </h4>
                                                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                                                    {s.reason}
                                                </p>
                                            </div>
                                            <div className="opacity-0 group-hover:opacity-100 transition-opacity self-center">
                                                <span className="text-xs font-medium text-indigo-600 dark:text-indigo-400 bg-white dark:bg-slate-800 px-3 py-1.5 rounded-full shadow-sm">
                                                    Select
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default StrategyAdvisorModal;
