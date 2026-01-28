
import React, { useState, useMemo } from 'react';
import { Search, ChevronDown, ChevronUp, Trophy } from 'lucide-react';

const ResultsTable = ({ data }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [sortConfig, setSortConfig] = useState({ key: 'processed.meanPoints', direction: 'desc' });

    // Flatten data for easier sorting/search if needed, or handle deep access
    const filteredData = useMemo(() => {
        return data.filter(student => {
            const searchStr = searchTerm.toLowerCase();
            return Object.values(student).some(val =>
                String(val).toLowerCase().includes(searchStr)
            );
        });
    }, [data, searchTerm]);

    const sortedData = useMemo(() => {
        let sortableItems = [...filteredData];
        if (sortConfig !== null) {
            sortableItems.sort((a, b) => {
                // Handle nested processed keys
                let aVal = a;
                let bVal = b;

                if (sortConfig.key.includes('.')) {
                    const keys = sortConfig.key.split('.');
                    aVal = keys.reduce((obj, key) => obj?.[key], a);
                    bVal = keys.reduce((obj, key) => obj?.[key], b);
                } else {
                    aVal = a[sortConfig.key];
                    bVal = b[sortConfig.key];
                }

                // Numeric comparison
                if (!isNaN(parseFloat(aVal)) && !isNaN(parseFloat(bVal))) {
                    aVal = parseFloat(aVal);
                    bVal = parseFloat(bVal);
                }

                if (aVal < bVal) {
                    return sortConfig.direction === 'ascending' ? -1 : 1;
                }
                if (aVal > bVal) {
                    return sortConfig.direction === 'ascending' ? 1 : -1;
                }
                return 0;
            });
        }
        return sortableItems;
    }, [filteredData, sortConfig]);

    const requestSort = (key) => {
        let direction = 'ascending';
        if (sortConfig.key === key && sortConfig.direction === 'ascending') {
            direction = 'descending';
        }
        setSortConfig({ key, direction });
    };

    const getSortIcon = (name) => {
        if (sortConfig.key !== name) return <div className="w-4 h-4 ml-1 opacity-0 group-hover:opacity-50 inline-block">↕</div>;
        return sortConfig.direction === 'ascending' ? <ChevronUp className="w-4 h-4 ml-1 inline-block" /> : <ChevronDown className="w-4 h-4 ml-1 inline-block" />;
    };

    return (
        <div className="card w-full animate-fade-in" style={{ animationDelay: '0.2s' }}>
            <div className="flex flex-col md:flex-row justify-between items-end mb-8 gap-6">
                <div>
                    <h3 className="text-2xl font-bold flex items-center gap-3 text-gray-800 dark:text-white">
                        <div className="p-2 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-lg shadow-lg shadow-orange-500/20">
                            <Trophy className="w-6 h-6 text-white" />
                        </div>
                        Student Rankings
                    </h3>
                    <p className="text-gray-500 mt-1 ml-1">View and manage student performance</p>
                </div>

                <div className="relative w-full md:max-w-xl group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <Search className="h-5 w-5 text-gray-400 group-focus-within:text-primary transition-colors" />
                    </div>
                    <input
                        type="text"
                        placeholder="Search by name or admission number..."
                        className="block w-full pl-12 pr-4 py-4 rounded-xl border-0 bg-white dark:bg-slate-800 text-gray-900 dark:text-gray-100 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.1)] ring-1 ring-gray-200 dark:ring-gray-700 placeholder:text-gray-400 focus:ring-2 focus:ring-primary/50 focus:shadow-[0_8px_30px_-4px_rgba(79,70,229,0.2)] transition-all duration-300 text-lg"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            <div className="table-container">
                <table>
                    <thead>
                        <tr>
                            <th className="cursor-pointer group hover:bg-black/5 transition-colors" onClick={() => requestSort('processed.meanPoints')}>
                                Rank {getSortIcon('processed.meanPoints')}
                            </th>
                            {/* Attempt to guess Name column */}
                            <th className="cursor-pointer group hover:bg-black/5 transition-colors" onClick={() => requestSort('Name')}>
                                Name {getSortIcon('Name')}
                            </th>
                            <th className="cursor-pointer group hover:bg-black/5 transition-colors" onClick={() => requestSort('processed.meanGrade')}>
                                Mean Grade {getSortIcon('processed.meanGrade')}
                            </th>
                            <th className="cursor-pointer group hover:bg-black/5 transition-colors" onClick={() => requestSort('processed.totalPoints')}>
                                Points {getSortIcon('processed.totalPoints')}
                            </th>
                            <th>Subjects Used</th>
                        </tr>
                    </thead>
                    <tbody>
                        {sortedData.map((student, index) => (
                            <tr key={index} className="group transition-colors border-b border-gray-100 last:border-0">
                                <td className="font-medium text-gray-500">#{index + 1}</td>
                                <td className="font-semibold text-gray-800">
                                    {student.Name || student.name || student['Student Name'] || 'Unknown'}
                                    <div className="text-xs text-gray-400 font-normal">
                                        {student.Adm || student.adm || student.Admission || ''}
                                    </div>
                                </td>
                                <td>
                                    <span className={`
                    inline-flex items-center justify-center w-8 h-8 rounded-full text-sm font-bold
                    ${['A', 'A-'].includes(student.processed.meanGrade) ? 'bg-green-100 text-green-700' : ''}
                    ${['B+', 'B', 'B-'].includes(student.processed.meanGrade) ? 'bg-blue-100 text-blue-700' : ''}
                    ${['C+', 'C', 'C-'].includes(student.processed.meanGrade) ? 'bg-yellow-100 text-yellow-700' : ''}
                    ${['D+', 'D', 'D-', 'E'].includes(student.processed.meanGrade) ? 'bg-red-100 text-red-700' : ''}
                  `}>
                                        {student.processed.meanGrade}
                                    </span>
                                </td>
                                <td className="font-mono text-sm">
                                    {student.processed.totalPoints}
                                </td>
                                <td className="text-sm text-gray-500 max-w-xs truncate" title={student.processed.subjectsIncluded}>
                                    {student.processed.subjectsIncluded}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <div className="mt-4 text-xs text-center text-gray-400">
                Showing top {Math.min(sortedData.length, 50)} of {data.length} students
            </div>
        </div>
    );
};

export default ResultsTable;
