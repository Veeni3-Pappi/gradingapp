
import React, { useState } from 'react';
import { X, Check, RotateCcw } from 'lucide-react';

const DEFAULT_THRESHOLDS = [
    { grade: 'A', min: 81 },
    { grade: 'A-', min: 74 },
    { grade: 'B+', min: 67 },
    { grade: 'B', min: 60 },
    { grade: 'B-', min: 53 },
    { grade: 'C+', min: 46 },
    { grade: 'C', min: 39 },
    { grade: 'C-', min: 32 },
    { grade: 'D+', min: 25 },
    { grade: 'D', min: 18 },
    { grade: 'D-', min: 11 },
    { grade: 'E', min: 0 }
];

const GradingConfig = ({ onSave, onClose }) => {
    const [subjects] = useState(['Mathematics', 'English', 'Kiswahili', 'Chemistry', 'Biology', 'Physics', 'History', 'Geography', 'CRE', 'Business', 'Computer']);
    const [customConfig, setCustomConfig] = useState({});
    const [selectedSubject, setSelectedSubject] = useState('Mathematics');

    const handleThresholdChange = (grade, value) => {
        setCustomConfig(prev => ({
            ...prev,
            [selectedSubject]: prev[selectedSubject]?.map(t =>
                t.grade === grade ? { ...t, min: parseInt(value) || 0 } : t
            ) || DEFAULT_THRESHOLDS.map(t =>
                t.grade === grade ? { ...t, min: parseInt(value) || 0 } : t
            )
        }));
    };

    const currentThresholds = customConfig[selectedSubject] || DEFAULT_THRESHOLDS;

    const handleSave = () => {
        onSave(customConfig);
        onClose();
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Heavy Backdrop */}
            <div className="absolute inset-0 bg-[#000000] opacity-95 backdrop-blur-3xl" />

            {/* Modal Container - Nearly Fullscreen */}
            <div className="relative w-[98%] max-w-[1920px] h-[95vh] flex bg-[#050505] rounded-[32px] shadow-2xl overflow-hidden border border-white/5 font-sans animate-fade-in shadow-black">

                {/* Sidebar - Extra Wide & Centered */}
                <div className="w-[450px] bg-[#0a0a0a] border-r border-white/5 flex flex-col pt-10">
                    <div className="px-8 pb-8 text-center">
                        <h2 className="text-xl font-bold text-gray-200 uppercase tracking-[0.2em] mb-2">Subject List</h2>
                        <div className="h-1 w-12 bg-emerald-500 rounded-full mx-auto" />
                    </div>

                    <div className="flex-1 overflow-y-auto px-8 space-y-3 custom-scrollbar">
                        {subjects.map(sub => {
                            const isConfigured = !!customConfig[sub];
                            const isSelected = selectedSubject === sub;

                            return (
                                <button
                                    key={sub}
                                    onClick={() => setSelectedSubject(sub)}
                                    className={`w-full relative px-8 py-6 rounded-2xl text-2xl transition-all duration-300 flex items-center justify-center group font-medium
                    ${isSelected
                                            ? 'bg-white text-black shadow-xl shadow-white/5 scale-[1.02]'
                                            : 'text-gray-500 hover:text-white hover:bg-white/5'
                                        }`}
                                >
                                    <span className="tracking-tight">{sub}</span>

                                    {/* Status Dot */}
                                    {isConfigured && !isSelected && (
                                        <div className="absolute right-6 w-3 h-3 rounded-full bg-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.8)]" />
                                    )}
                                    {isConfigured && isSelected && (
                                        <div className="absolute right-6 w-3 h-3 rounded-full bg-emerald-600" />
                                    )}
                                </button>
                            );
                        })}
                    </div>

                    <div className="p-10 border-t border-white/5 bg-[#080808]">
                        <div className="text-base text-gray-500 flex items-center justify-center gap-3">
                            <div className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                            <span className="leading-none">Configured Subjects</span>
                        </div>
                    </div>
                </div>

                {/* Main Content */}
                <div className="flex-1 flex flex-col bg-[#050505] relative">

                    {/* Header */}
                    <div className="px-16 py-12 flex justify-between items-center bg-[#050505] z-10 border-b border-white/5">
                        <div>
                            <h3 className="text-5xl font-black text-white tracking-tighter mb-4">
                                {selectedSubject}
                            </h3>
                            <p className="text-gray-400 text-xl font-light">Set minimum scores required for each grade level.</p>
                        </div>

                        <button
                            onClick={() => setCustomConfig(prev => {
                                const next = { ...prev };
                                delete next[selectedSubject];
                                return next;
                            })}
                            className="flex items-center gap-3 px-8 py-4 text-base font-bold uppercase tracking-widest text-gray-500 hover:text-red-400 hover:bg-red-500/10 rounded-full transition-all border border-transparent hover:border-red-500/20"
                        >
                            <RotateCcw className="w-5 h-5" />
                            Reset
                        </button>
                    </div>

                    {/* Grid Content */}
                    <div className="flex-1 overflow-y-auto px-16 py-12">
                        <div className="grid grid-cols-2 gap-x-32 gap-y-10 max-w-6xl mx-auto">

                            {/* Headers */}
                            <div className="col-span-1 text-gray-500 font-bold mb-4 uppercase tracking-[0.15em] text-sm pl-4 border-b border-gray-800 pb-4">Grade Level</div>
                            <div className="col-span-1 text-gray-500 font-bold mb-4 uppercase tracking-[0.15em] text-sm pl-4 border-b border-gray-800 pb-4">Minimum Score Required</div>

                            {/* Rows */}
                            {currentThresholds.map((t) => {
                                const defaultVal = DEFAULT_THRESHOLDS.find(d => d.grade === t.grade)?.min;
                                const isCustom = t.min !== defaultVal;

                                return (
                                    <React.Fragment key={t.grade}>
                                        {/* Grade Box */}
                                        <div className="bg-[#0f0f0f] rounded-3xl px-10 py-8 flex items-center justify-between border border-white/5 group hover:border-white/10 transition-colors">
                                            <span className="text-4xl font-bold text-white tracking-tight">{t.grade}</span>
                                            <span className="text-xl text-gray-700 font-mono group-hover:text-gray-600 transition-colors">Default: {defaultVal}</span>
                                        </div>

                                        {/* Input Box */}
                                        <div className="relative">
                                            <input
                                                type="number"
                                                min="0"
                                                max="100"
                                                placeholder={defaultVal}
                                                value={t.min}
                                                onChange={(e) => handleThresholdChange(t.grade, e.target.value)}
                                                className={`w-full block bg-[#0a0a0a] text-white rounded-3xl px-10 py-8 text-4xl outline-none transition-all font-mono text-center
                           ${isCustom
                                                        ? 'ring-2 ring-emerald-500 shadow-[0_0_40px_-5px_rgba(16,185,129,0.15)] bg-[#0c130f]'
                                                        : 'border-2 border-white/5 focus:border-white/20 hover:bg-[#111]'
                                                    }
                         `}
                                            />
                                            <div className="absolute right-8 top-1/2 transform -translate-y-1/2 text-gray-600 text-lg font-medium pointer-events-none">
                                                PTS
                                            </div>
                                        </div>
                                    </React.Fragment>
                                );
                            })}
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="px-16 py-8 flex justify-between items-center bg-[#050505] z-20 sticky bottom-0 border-t border-white/10">
                        <button
                            onClick={onClose}
                            className="px-12 py-6 rounded-full text-xl font-bold text-gray-500 hover:text-white hover:bg-white/10 transition-all"
                        >
                            Discard Changes
                        </button>
                        <button
                            onClick={handleSave}
                            className="flex items-center gap-4 bg-white text-black hover:bg-emerald-400 hover:text-black px-16 py-6 rounded-full text-2xl font-bold shadow-[0_0_40px_-5px_rgba(255,255,255,0.3)] hover:shadow-[0_0_60px_-10px_rgba(52,211,153,0.5)] transition-all transform hover:-translate-y-1 hover:scale-[1.01]"
                        >
                            <Check className="w-8 h-8" />
                            Save Configuration
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default GradingConfig;
