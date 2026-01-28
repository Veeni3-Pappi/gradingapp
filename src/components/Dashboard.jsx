
import React, { useMemo } from 'react';
import { Bar, Pie } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement } from 'chart.js';
import { Download, Users, Star, TrendingUp, BookOpen, Trophy } from 'lucide-react';
import * as XLSX from 'xlsx';
import ResultsTable from './ResultsTable';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement);

const Dashboard = ({ data, onReset }) => {

    // Calculations
    const stats = useMemo(() => {
        const totalStudents = data.length;

        const grades = {};
        let totalPoints = 0;

        data.forEach(s => {
            const g = s.processed.meanGrade;
            grades[g] = (grades[g] || 0) + 1;
            totalPoints += s.processed.totalPoints;
        });

        const meanScore = (totalPoints / totalStudents).toFixed(2);

        // Grade Distribution for Chart
        const gradeOrder = ['A', 'A-', 'B+', 'B', 'B-', 'C+', 'C', 'C-', 'D+', 'D', 'D-', 'E'];
        const distribution = gradeOrder.map(g => grades[g] || 0);

        return {
            totalStudents,
            meanScore,
            grades,
            distribution
        };
    }, [data]);

    const handleExport = () => {
        // Prepare export data: flatten the object
        const exportData = data.map(s => {
            const { processed, ...rest } = s;
            return {
                ...rest,
                'Mean Grade': processed.meanGrade,
                'Total Points': processed.totalPoints,
                'Mean Points': processed.meanPoints,
                'Subjects Used': processed.subjectsIncluded
            };
        });

        const ws = XLSX.utils.json_to_sheet(exportData);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Processed Results");
        XLSX.writeFile(wb, "kcse_processed_results.xlsx");
    };

    const chartData = {
        labels: ['A', 'A-', 'B+', 'B', 'B-', 'C+', 'C', 'C-', 'D+', 'D', 'D-', 'E'],
        datasets: [
            {
                label: 'Number of Students',
                data: stats.distribution,
                backgroundColor: [
                    '#4f46e5', '#6366f1', '#818cf8', '#a5b4fc', '#c7d2fe', // Blues
                    '#10b981', '#34d399', '#6ee7b7', // Greens
                    '#f59e0b', '#fbbf24', '#fcd34d', // Yellows
                    '#ef4444' // Red
                ],
                borderRadius: 6,
            },
        ],
    };

    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { display: false },
            title: { display: true, text: 'Grade Distribution' },
        },
        scales: {
            y: { beginAtZero: true, grid: { display: false } },
            x: { grid: { display: false } }
        }
    };

    return (
        <div className="w-full max-w-7xl mx-auto space-y-8 animate-fade-in">

            {/* Header Actions */}
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
                <div>
                    <h2 className="text-3xl font-bold">Analysis Dashboard</h2>
                    <p className="text-gray-500">Overview of student performance</p>
                </div>
                <div className="flex gap-3">
                    <button onClick={onReset} className="btn btn-secondary">
                        Upload New File
                    </button>
                    <button onClick={handleExport} className="btn btn-primary">
                        <Download className="w-4 h-4" />
                        Export Results
                    </button>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatsCard
                    title="Total Students"
                    value={stats.totalStudents}
                    icon={<Users className="w-5 h-5 text-primary" />}
                    trend="+100%"
                />
                <StatsCard
                    title="Mean Score (Agg)"
                    value={stats.meanScore}
                    icon={<Star className="w-5 h-5 text-warning" />}
                    sub="/ 84"
                />
                <StatsCard
                    title="Top Grade"
                    value={Object.keys(stats.grades).find(key => stats.grades[key] > 0) || '-'}
                    icon={<Trophy className="w-5 h-5 text-success" />}
                />
                <StatsCard
                    title="Pass Rate (C+)"
                    value={`${Math.round(((stats.totalStudents - (stats.grades['D+'] || 0) - (stats.grades['D'] || 0) - (stats.grades['D-'] || 0) - (stats.grades['E'] || 0)) / stats.totalStudents * 100)) || 0}%`}
                    icon={<TrendingUp className="w-5 h-5 text-secondary" />}
                />
            </div>

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Chart Section */}
                <div className="card lg:col-span-3 h-80">
                    <Bar data={chartData} options={chartOptions} />
                </div>

                {/* Table Section */}
                <div className="lg:col-span-3">
                    <ResultsTable data={data} />
                </div>
            </div>
        </div>
    );
};

const StatsCard = ({ title, value, icon, sub, trend }) => (
    <div className="card p-6 flex flex-col justify-between hover:scale-[1.02] transition-transform">
        <div className="flex justify-between items-start mb-4">
            <div>
                <p className="text-sm font-medium text-gray-500">{title}</p>
                <h3 className="text-3xl font-bold mt-1">{value} <span className="text-sm text-gray-400 font-normal">{sub}</span></h3>
            </div>
            <div className="p-2 bg-gray-50 rounded-lg">
                {icon}
            </div>
        </div>
    </div>
);

export default Dashboard;
