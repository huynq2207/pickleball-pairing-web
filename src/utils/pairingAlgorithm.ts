import type { Member, Pair, PairingFormat } from '../types';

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
  bdPairs: Pair[];
  warnings: string[];
}

export function createPairs(members: Member[], format: PairingFormat): PairingResult {
  const warnings: string[] = [];

  // Separate by group
  const groupA = members.filter(m => m.group === 'A');
  const groupB = members.filter(m => m.group === 'B');
  const groupC = members.filter(m => m.group === 'C');
  const groupD = members.filter(m => m.group === 'D');

  if (format === '3-group') {
    // Format 3 nhóm: A-C vs B-B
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
      bdPairs: [],
      warnings
    };
  } else {
    // Format 4 nhóm: A-C vs B-D
    // Validation warnings
    if (groupA.length !== groupC.length) {
      warnings.push(`⚠️ Số người nhóm A (${groupA.length}) khác nhóm C (${groupC.length}). Cần A=C để ghép cặp A-C.`);
    }

    if (groupB.length !== groupD.length) {
      warnings.push(`⚠️ Số người nhóm B (${groupB.length}) khác nhóm D (${groupD.length}). Cần B=D để ghép cặp B-D.`);
    }

    // Shuffle for randomness
    const shuffledA = shuffleArray(groupA);
    const shuffledB = shuffleArray(groupB);
    const shuffledC = shuffleArray(groupC);
    const shuffledD = shuffleArray(groupD);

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

    // Create B-D pairs
    const bdPairs: Pair[] = [];
    const minBD = Math.min(shuffledB.length, shuffledD.length);

    for (let i = 0; i < minBD; i++) {
      bdPairs.push({
        id: `BD_${Date.now()}_${i}`,
        player1: shuffledB[i],
        player2: shuffledD[i],
        type: 'BD'
      });
    }

    return {
      acPairs,
      bbPairs: [],
      bdPairs,
      warnings
    };
  }
}

export function getBalanceRecommendation(members: Member[], format: PairingFormat): string | null {
  const groupA = members.filter(m => m.group === 'A').length;
  const groupB = members.filter(m => m.group === 'B').length;
  const groupC = members.filter(m => m.group === 'C').length;
  const groupD = members.filter(m => m.group === 'D').length;

  if (format === '3-group') {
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
  } else {
    // Format 4 nhóm
    const acPairs = Math.min(groupA, groupC);
    const bdPairs = Math.min(groupB, groupD);

    if (acPairs === bdPairs) {
      return null; // Balanced
    }

    const diff = Math.abs(acPairs - bdPairs);

    if (acPairs > bdPairs) {
      return `Cần thêm ${diff} người nhóm B và ${diff} người nhóm D để cân bằng với ${acPairs} cặp A-C`;
    } else {
      return `Cần thêm ${diff} người nhóm A và ${diff} người nhóm C để cân bằng với ${bdPairs} cặp B-D`;
    }
  }
}
