
import { processData, processStudent } from './src/utils/grading.js';

const mockData = [
    { Name: 'Student A', Math: 'A', Eng: 'B', Kis: 'C', Bio: 'A', Chem: 'A', Phy: 'A', Hist: 'A' },
    // Math: A(12), Eng: B(9), Kis: C(6). Best Lang: Eng(9).
    // Others: Bio(12), Chem(12), Phy(12), Hist(12). Kis(6) is not in top 5 others if we have 5 others.
    // Wait, we need 5 others. We have Bio, Chem, Phy, Hist... only 4 others?
    // Let's add more subjects to mockData.
    { Name: 'Student B', Math: 'E', Eng: 'A', Kis: 'A', Bio: 'A', Chem: 'A', Phy: 'A', Hist: 'A', Geo: 'A' }
];

console.log('Testing Logic...');

try {
    const result = processData(mockData);
    console.log('Processed Count:', result.length);
    console.log('Student A:', JSON.stringify(result[0].processed, null, 2));
    console.log('Student B:', JSON.stringify(result[1].processed, null, 2));
} catch (e) {
    console.error(e);
}
