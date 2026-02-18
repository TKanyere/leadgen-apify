import React, { useState, useEffect } from 'react';
import { SearchCriteria, BusinessLead, LoadingState, SearchHistoryItem, SavedList } from './types';
import { fetchLeadsAI, generateEmailDraft } from './services/geminiService';
import { searchLeadsApify } from './services/apifyService';
import SearchFilters from './components/SearchFilters';
import LeadTable from './components/LeadTable';
import LeadDetailDrawer from './components/LeadDetailDrawer';
import { Download, Building2, Moon, Sun, Save, Mail, Trash2 } from 'lucide-react';
import { CSV_HEADERS } from './constants';

const App: React.FC = () => {
    const [loadingState, setLoadingState] = useState<LoadingState>(LoadingState.IDLE);
    const [leads, setLeads] = useState<BusinessLead[]>([]);
    const [error, setError] = useState<string | null>(null);
    const [progressMessage, setProgressMessage] = useState('');

    // UI State
    const [darkMode, setDarkMode] = useState(false);
    const [selectedLeadId, setSelectedLeadId] = useState<string | null>(null);
    const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
    const [history, setHistory] = useState<SearchHistoryItem[]>([]);
    const [savedLists, setSavedLists] = useState<SavedList[]>([]);
    const [emailDraft, setEmailDraft] = useState<string | null>(null);
    const [showEmailModal, setShowEmailModal] = useState(false);

    // Initialize from LocalStorage
    useEffect(() => {
        const savedHistory = localStorage.getItem('leadgen_history');
        if (savedHistory) setHistory(JSON.parse(savedHistory));

        const savedListsData = localStorage.getItem('leadgen_lists');
        if (savedListsData) setSavedLists(JSON.parse(savedListsData));

        if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
            setDarkMode(true);
        }
    }, []);

    // Update Dark Mode
    useEffect(() => {
        if (darkMode) {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
    }, [darkMode]);

    const addToHistory = (criteria: SearchCriteria) => {
        const newItem: SearchHistoryItem = { timestamp: Date.now(), criteria };
        const updated = [newItem, ...history].slice(0, 10);
        setHistory(updated);
        localStorage.setItem('leadgen_history', JSON.stringify(updated));
    };

    const handleSearch = async (criteria: SearchCriteria, mode: 'ai' | 'apify') => {
        setLoadingState(LoadingState.SEARCHING);
        setError(null);
        setLeads([]);
        setSelectedIds(new Set());

        addToHistory(criteria);

        try {
            if (mode === 'apify') {
                // Apify Leads Finder — single actor for B2B contacts
                setProgressMessage('Starting Apify Leads Finder...');
                const data = await searchLeadsApify(criteria, (msg) => {
                    setProgressMessage(msg);
                });
                setLeads(data);
            } else {
                // AI-only mode (quick)
                setProgressMessage('Querying Gemini AI...');
                const data = await fetchLeadsAI(criteria);
                setLeads(data);
            }

            setLoadingState(LoadingState.COMPLETE);
            setProgressMessage('');
        } catch (err: any) {
            console.error('Search error:', err);
            const msg = err?.message || String(err);
            setError(`Search failed: ${msg}`);
            setLoadingState(LoadingState.ERROR);
            setProgressMessage('');
        }
    };

    const handleSaveList = () => {
        if (leads.length === 0) return;
        const name = prompt("Name this list:", `${leads[0].location} ${leads[0].industry}`);
        if (name) {
            const newList: SavedList = {
                id: crypto.randomUUID(),
                name,
                date: new Date().toLocaleDateString(),
                leads
            };
            const updated = [newList, ...savedLists];
            setSavedLists(updated);
            localStorage.setItem('leadgen_lists', JSON.stringify(updated));
        }
    };

    const handleLoadList = (list: SavedList) => {
        setLeads(list.leads);
        setSelectedIds(new Set());
    };

    const handleDeleteList = (id: string, e: React.MouseEvent) => {
        e.stopPropagation();
        const updated = savedLists.filter(l => l.id !== id);
        setSavedLists(updated);
        localStorage.setItem('leadgen_lists', JSON.stringify(updated));
    };

    const handleExportCSV = () => {
        if (leads.length === 0) return;
        const rows = leads.map(lead => [
            `"${lead.name.replace(/"/g, '""')}"`,
            `"${lead.industry.replace(/"/g, '""')}"`,
            `"${lead.location.replace(/"/g, '""')}"`,
            lead.rating,
            lead.reviewCount,
            `"${lead.phone.replace(/"/g, '""')}"`,
            `"${lead.email.replace(/"/g, '""')}"`,
            `"${lead.website.replace(/"/g, '""')}"`,
            `"${(lead.address || '').replace(/"/g, '""')}"`,
            `"${(lead.socialProfiles?.linkedin || '').replace(/"/g, '""')}"`,
            `"${(lead.socialProfiles?.twitter || '').replace(/"/g, '""')}"`,
            `"${(lead.socialProfiles?.facebook || '').replace(/"/g, '""')}"`,
            `"${lead.description.replace(/"/g, '""')}"`,
            lead.dataSource,
        ]);

        const csvContent = [CSV_HEADERS.join(','), ...rows.map(row => row.join(','))].join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `leads_export_${new Date().toISOString().slice(0, 10)}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const handleToggleSelect = (id: string) => {
        const newSet = new Set(selectedIds);
        if (newSet.has(id)) newSet.delete(id);
        else newSet.add(id);
        setSelectedIds(newSet);
    };

    const handleToggleAll = () => {
        if (selectedIds.size === leads.length) setSelectedIds(new Set());
        else setSelectedIds(new Set(leads.map(l => l.id)));
    };

    const handleGenerateEmail = async () => {
        const selected = leads.filter(l => selectedIds.has(l.id));
        if (selected.length === 0) return;

        setEmailDraft("Generating email draft...");
        setShowEmailModal(true);
        try {
            const draft = await generateEmailDraft(selected);
            setEmailDraft(draft);
        } catch (e) {
            setEmailDraft("Error generating draft.");
        }
    };

    return (
        <div className={`min-h-screen font-sans pb-20 transition-colors duration-300 ${darkMode ? 'bg-slate-900 text-slate-100' : 'bg-slate-50 text-slate-900'}`}>

            {/* Detail Drawer */}
            <LeadDetailDrawer
                lead={selectedLeadId ? leads.find(l => l.id === selectedLeadId) || null : null}
                isOpen={!!selectedLeadId}
                onClose={() => setSelectedLeadId(null)}
            />

            {/* Email Modal */}
            {showEmailModal && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setShowEmailModal(false)}>
                    <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl max-w-2xl w-full p-6 space-y-4" onClick={e => e.stopPropagation()}>
                        <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-700 pb-4">
                            <h3 className="text-lg font-bold">Outreach Email Draft</h3>
                            <button onClick={() => setShowEmailModal(false)} className="text-slate-400 hover:text-slate-600">Close</button>
                        </div>
                        <div className="bg-slate-50 dark:bg-slate-900 p-4 rounded-lg border border-slate-200 dark:border-slate-700 font-mono text-sm whitespace-pre-wrap h-64 overflow-y-auto">
                            {emailDraft}
                        </div>
                        <div className="flex justify-end gap-2">
                            <button
                                onClick={() => { navigator.clipboard.writeText(emailDraft || ""); alert("Copied!"); }}
                                className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg font-medium text-sm"
                            >
                                Copy to Clipboard
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Header */}
            <header className="bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 sticky top-0 z-30 transition-colors">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <div className="bg-primary-600 p-1.5 rounded-lg">
                            <Building2 className="w-6 h-6 text-white" />
                        </div>
                        <h1 className="text-xl font-bold bg-gradient-to-r from-primary-700 to-primary-500 bg-clip-text text-transparent">
                            LeadGen UK
                        </h1>
                        <span className="text-[10px] font-medium bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 px-2 py-0.5 rounded-full">
                            + Apify
                        </span>
                    </div>
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => setDarkMode(!darkMode)}
                            className="p-2 rounded-lg bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors"
                        >
                            {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                        </button>
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">

                <div className="max-w-3xl">
                    <h2 className="text-3xl font-bold tracking-tight">
                        Targeted B2B Lead Generation
                    </h2>
                    <p className="mt-2 text-lg text-slate-600 dark:text-slate-400">
                        AI-powered lead scraping and qualification — now with real data from Apify.
                    </p>
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">

                    {/* Left Panel */}
                    <div className="xl:col-span-4 space-y-6 sticky top-24">
                        <SearchFilters
                            onSearch={handleSearch}
                            loadingState={loadingState}
                            progressMessage={progressMessage}
                            history={history}
                            onHistoryClick={(c) => handleSearch(c, 'apify')}
                        />

                        {/* Saved Lists Widget */}
                        <div className="bg-white dark:bg-slate-800 p-4 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
                            <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-3 flex items-center gap-2">
                                <Save className="w-4 h-4" /> Saved Lists
                            </h4>
                            {savedLists.length === 0 ? (
                                <p className="text-xs text-slate-400 italic">No saved lists yet.</p>
                            ) : (
                                <div className="space-y-2 max-h-48 overflow-y-auto custom-scrollbar">
                                    {savedLists.map(list => (
                                        <div
                                            key={list.id}
                                            onClick={() => handleLoadList(list)}
                                            className="group flex items-center justify-between p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer transition-colors"
                                        >
                                            <div className="overflow-hidden">
                                                <div className="font-medium text-sm truncate dark:text-slate-200">{list.name}</div>
                                                <div className="text-[10px] text-slate-400">{list.leads.length} leads • {list.date}</div>
                                            </div>
                                            <button
                                                onClick={(e) => handleDeleteList(list.id, e)}
                                                className="p-1.5 opacity-0 group-hover:opacity-100 hover:bg-red-50 dark:hover:bg-red-900/30 hover:text-red-600 rounded"
                                            >
                                                <Trash2 className="w-3.5 h-3.5" />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {error && (
                            <div className="p-4 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 text-sm rounded-lg border border-red-100 dark:border-red-900/30">
                                {error}
                            </div>
                        )}
                    </div>

                    {/* Right Panel */}
                    <div className="xl:col-span-8 flex flex-col h-[600px] xl:h-[calc(100vh-200px)] min-h-[500px]">
                        {/* Toolbar */}
                        <div className="bg-white dark:bg-slate-800 p-2 rounded-lg border border-slate-200 dark:border-slate-700 mb-4 flex flex-wrap gap-2 items-center justify-between shadow-sm">
                            <div className="flex items-center gap-3 px-2">
                                <h3 className="text-sm font-bold text-slate-700 dark:text-slate-200">
                                    {leads.length > 0 ? `${leads.length} Leads Found` : 'Results'}
                                </h3>
                                {selectedIds.size > 0 && (
                                    <span className="text-xs bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 px-2 py-0.5 rounded-full font-medium">
                                        {selectedIds.size} selected
                                    </span>
                                )}
                            </div>

                            <div className="flex items-center gap-2">
                                {/* Bulk Actions */}
                                {selectedIds.size > 0 && (
                                    <button
                                        onClick={handleGenerateEmail}
                                        className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 rounded-md hover:bg-indigo-100 dark:hover:bg-indigo-900/50 transition-colors"
                                    >
                                        <Mail className="w-3.5 h-3.5" />
                                        Draft Email
                                    </button>
                                )}

                                <div className="h-4 w-px bg-slate-200 dark:bg-slate-700 mx-1"></div>

                                <button
                                    onClick={handleSaveList}
                                    disabled={leads.length === 0}
                                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-md transition-colors disabled:opacity-50"
                                >
                                    <Save className="w-3.5 h-3.5" />
                                    Save List
                                </button>

                                <button
                                    onClick={handleExportCSV}
                                    disabled={leads.length === 0}
                                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-md transition-colors disabled:opacity-50"
                                >
                                    <Download className="w-3.5 h-3.5" />
                                    CSV
                                </button>
                            </div>
                        </div>

                        <div className="flex-1 min-h-0">
                            <LeadTable
                                leads={leads}
                                selectedIds={selectedIds}
                                onToggleSelect={handleToggleSelect}
                                onToggleAll={handleToggleAll}
                                onLeadClick={(lead) => setSelectedLeadId(lead.id)}
                            />
                        </div>
                    </div>

                </div>
            </main>
        </div>
    );
};

export default App;
