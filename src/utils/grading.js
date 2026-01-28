
const POINTS_MAP = {
    'A': 12, 'A-': 11,
    'B+': 10, 'B': 9, 'B-': 8,
    'C+': 7, 'C': 6, 'C-': 5,
    'D+': 4, 'D': 3, 'D-': 2,
    'E': 1
};

// Default thresholds (Score -> Grade)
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

export const getPoints = (grade) => {
    if (!grade) return 0;
    return POINTS_MAP[grade.toString().toUpperCase()] || 0;
};

export const getGradeFromPoints = (points) => {
    const rounded = Math.round(points);
    // Always use default standard for Overall Grade (Aggregate) unless we want custom overall, 
    // but usually "grading system" means subjet grading. 
    // Requirement: "system accepts value/ marks as well... grading system can be tuned specifically for each subject"
    // So Overall Grade likely stays standard 84-point agg.
    const match = DEFAULT_THRESHOLDS.find(t => rounded >= t.min);
    return match ? match.grade : 'E';
};

// New function to convert Mark -> Grade based on subject config
const getGradeFromMark = (mark, thresholds) => {
    const score = parseFloat(mark);
    if (isNaN(score)) return null; // Not a mark

    const sortedThresholds = [...(thresholds || DEFAULT_THRESHOLDS)].sort((a, b) => b.min - a.min);
    const match = sortedThresholds.find(t => score >= t.min);
    return match ? match.grade : 'E';
};

const isSubject = (key) => {
    const lower = key.toLowerCase();
    // Exclude non-subject columns
    const excluded = ['name', 'adm', 'no', 'index', 'stream', 'gender', 'kcpe', 'total', 'mean', 'grade', 'rank'];
    return !excluded.some(ex => lower.includes(ex));
};

// Specific checks for KCSE rules
const isMath = (s) => s.toLowerCase().includes('math');
const isLang = (s) => {
    const l = s.toLowerCase();
    return l.includes('eng') || l.includes('kis') || l.includes('ksl');
};

// Pass customConfig here
export const processStudent = (student, customConfig = {}) => {
    if (!student) return null;

    // 1. Extract subjects and points
    const subjectPerformance = [];
    const details = {};

    Object.entries(student).forEach(([key, value]) => {
        if (isSubject(key)) {
            let grade = value;
            let usedMark = null;

            // Check if value is a Number (Mark) or String (Grade)
            // If it's a number (0-100), treat as Mark
            // Or if it's a string looking like a number
            if (!isNaN(parseFloat(value)) && isFinite(value)) {
                // It is a mark!
                // Get thresholds for this subject
                // Match simplified subject name to key in config? 
                // Strategy: Try to find config key contained in subject name (e.g. 'Eng' in 'English')
                let thresholds = DEFAULT_THRESHOLDS;

                // Find config key that matches subject name
                const configKey = Object.keys(customConfig).find(k => key.toLowerCase().includes(k.toLowerCase()))
                    || Object.keys(customConfig).find(k => k.toLowerCase().includes(key.toLowerCase()));
                // Reverse check might perform poorly if config key is generic, but usually ok.

                if (configKey) {
                    thresholds = customConfig[configKey];
                }

                grade = getGradeFromMark(value, thresholds);
                usedMark = value;
            }

            if (grade && POINTS_MAP[grade.toString().toUpperCase()]) {
                subjectPerformance.push({
                    subject: key,
                    grade: grade.toString().toUpperCase(),
                    points: getPoints(grade),
                    rawMark: usedMark
                });
            }

        } else {
            details[key] = value;
        }
    });

    // Sort by points desc
    subjectPerformance.sort((a, b) => b.points - a.points);

    // 2. Selection Logic
    let selectedSubjects = [];
    let usedIndices = new Set();

    // A. Mandatory: Math
    const mathSubjectIndex = subjectPerformance.findIndex(s => isMath(s.subject));
    if (mathSubjectIndex !== -1) {
        selectedSubjects.push(subjectPerformance[mathSubjectIndex]);
        usedIndices.add(mathSubjectIndex);
    }

    // B. Mandatory: Best Language
    const langIndices = subjectPerformance
        .map((s, i) => ({ ...s, originalIndex: i }))
        .filter(s => isLang(s.subject) && !usedIndices.has(s.originalIndex));

    if (langIndices.length > 0) {
        const bestLang = langIndices[0];
        selectedSubjects.push(subjectPerformance[bestLang.originalIndex]);
        usedIndices.add(bestLang.originalIndex);
    }

    // C. Best 5 Others
    const remaining = subjectPerformance.filter((_, i) => !usedIndices.has(i));
    const bestOthers = remaining.slice(0, 5);
    selectedSubjects = [...selectedSubjects, ...bestOthers];

    // 3. Calculation
    const totalPoints = selectedSubjects.reduce((sum, s) => sum + s.points, 0);
    const subjectsCount = selectedSubjects.length;
    const meanPoints = subjectsCount > 0 ? totalPoints / subjectsCount : 0;

    // Overall Grade (Aggregate 84)
    const overallGrade = getGradeFromPoints(totalPoints);

    return {
        ...details,
        processed: {
            totalPoints,
            meanPoints: meanPoints.toFixed(4),
            meanGrade: overallGrade,
            subjectsIncluded: selectedSubjects.map(s => `${s.subject}${s.rawMark ? `[${s.rawMark}]` : ''} (${s.grade})`).join(', '),
            subjectDetails: selectedSubjects
        }
    };
};

export const processData = (rawData, customConfig = {}) => {
    return rawData.map(s => processStudent(s, customConfig)).filter(s => s !== null && s.processed.subjectDetails.length > 0);
};
