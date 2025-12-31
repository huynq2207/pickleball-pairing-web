import { Member, Pair } from '../types';

// Shuffle array randomly
function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export interface PairingResult {
  acPairs: Pair[];
  bbPairs: Pair[];
  warnings: string[];
}

export function createPairs(members: Member[]): PairingResult {
  const warnings: string[] = [];

  // Separate by group
  const groupA = members.filter(m => m.group === 'A');
  const groupB = members.filter(m => m.group === 'B');
  const groupC = members.filter(m => m.group === 'C');

  // Validation warnings
  if (groupA.length !== groupC.length) {
    warnings.push(`⚠️ Số người nhóm A (${groupA.length}) khác nhóm C (${groupC.length}). Một số người sẽ không được ghép cặp.`);
  }

  if (groupB.length % 2 !== 0) {
    warnings.push(`⚠️ Số người nhóm B (${groupB.length}) là số lẻ. Một người sẽ không được ghép cặp.`);
  }

  // Shuffle for randomness
  const shuffledA = shuffleArray(groupA);
  const shuffledB = shuffleArray(groupB);
  const shuffledC = shuffleArray(groupC);

  // Create A-C pairs
  const acPairs: Pair[] = [];
  const minAC = Math.min(shuffledA.length, shuffledC.length);

  for (let i = 0; i < minAC; i++) {
    acPairs.push({
      id: `AC_${Date.now()}_${i}`,
      player1: shuffledA[i],
      player2: shuffledC[i],
      type: 'AC'
    });
  }

  // Create B-B pairs
  const bbPairs: Pair[] = [];
  const maxBB = Math.floor(shuffledB.length / 2);

  for (let i = 0; i < maxBB; i++) {
    bbPairs.push({
      id: `BB_${Date.now()}_${i}`,
      player1: shuffledB[i * 2],
      player2: shuffledB[i * 2 + 1],
      type: 'BB'
    });
  }

  return {
    acPairs,
    bbPairs,
    warnings
  };
}

export function getBalanceRecommendation(members: Member[]): string | null {
  const groupA = members.filter(m => m.group === 'A').length;
  const groupB = members.filter(m => m.group === 'B').length;
  const groupC = members.filter(m => m.group === 'C').length;

  const acPairs = Math.min(groupA, groupC);
  const bbPairs = Math.floor(groupB / 2);

  if (acPairs === bbPairs) {
    return null; // Balanced
  }

  const diff = Math.abs(acPairs - bbPairs);

  if (acPairs > bbPairs) {
    const needMoreB = diff * 2;
    return `Cần thêm ${needMoreB} người nhóm B để cân bằng với ${acPairs} cặp A-C`;
  } else {
    const needMoreAC = diff;
    return `Cần thêm ${needMoreAC} người nhóm A hoặc C để cân bằng với ${bbPairs} cặp B-B`;
  }
}
