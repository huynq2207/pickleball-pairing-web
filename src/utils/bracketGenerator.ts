import type { Pair, Match, PoolGroup, KnockoutRound, Standing, PairingFormat } from '../types';

function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

// Generate pool stage (vòng bảng)
export function generatePoolStage(acPairs: Pair[], bbPairs: Pair[], bdPairs: Pair[], format: PairingFormat): PoolGroup[] {
  // Shuffle AC and BB/BD pairs separately
  const shuffledAC = shuffleArray(acPairs);
  const shuffledOther = format === '3-group' ? shuffleArray(bbPairs) : shuffleArray(bdPairs);

  // Initialize 4 pools
  const poolGroups: PoolGroup[] = [];
  const poolNames = ['Bảng A', 'Bảng B', 'Bảng C', 'Bảng D'];
  const NUM_POOLS = 4;

  // Create empty pools
  for (let i = 0; i < NUM_POOLS; i++) {
    poolGroups.push({
      id: `pool_${i}`,
      name: poolNames[i],
      teams: [],
      matches: [],
      standings: []
    });
  }

  // Merge all teams for balanced distribution
  const allTeams = [...shuffledAC, ...shuffledOther];

  // Distribute teams using balanced algorithm
  // Always add to the pool with the least teams to maintain balance
  allTeams.forEach(team => {
    // Find pool with minimum team count
    const poolIndex = poolGroups.reduce((minIdx, pool, idx) =>
      pool.teams.length < poolGroups[minIdx].teams.length ? idx : minIdx, 0
    );
    poolGroups[poolIndex].teams.push(team);
  });

  // Generate round-robin matches for each pool
  poolGroups.forEach(pool => {
    pool.matches = generateRoundRobinMatches(pool.teams);
  });

  return poolGroups;
}

// Generate round-robin matches within a pool
function generateRoundRobinMatches(teams: Pair[]): Match[] {
  const matches: Match[] = [];
  let matchNumber = 1;

  // Every team plays every other team once
  for (let i = 0; i < teams.length; i++) {
    for (let j = i + 1; j < teams.length; j++) {
      const team1 = teams[i];
      const team2 = teams[j];

      // Determine which is AC and which is BB/BD
      let pairAC: Pair, pairBB: Pair;

      if (team1.type === 'AC') {
        pairAC = team1;
        pairBB = team2; // Could be BB or BD
      } else if (team2.type === 'AC') {
        pairAC = team2;
        pairBB = team1; // Could be BB or BD
      } else {
        // Neither is AC (both are BB or BD)
        pairAC = team1;
        pairBB = team2;
      }

      matches.push({
        id: `match_${Date.now()}_${matchNumber}`,
        matchNumber,
        pairAC,
        pairBB,
        startTime: 0, // Will be calculated later
        endTime: 0
      });

      matchNumber++;
    }
  }

  return matches;
}

// Calculate standings for a pool
export function calculateStandings(poolGroup: PoolGroup): Standing[] {
  const standings: Standing[] = poolGroup.teams.map(team => ({
    team,
    played: 0,
    won: 0,
    lost: 0,
    points: 0,
    rank: 0
  }));

  // Count wins/losses from matches with results
  poolGroup.matches.forEach(match => {
    if (!match.winner) return;

    const acIndex = standings.findIndex(s => s.team.id === match.pairAC.id);
    const bbIndex = standings.findIndex(s => s.team.id === match.pairBB.id);

    if (acIndex >= 0) {
      standings[acIndex].played++;
      if (match.winner === 'AC') {
        standings[acIndex].won++;
        standings[acIndex].points += 3;
      } else {
        standings[acIndex].lost++;
      }
    }

    if (bbIndex >= 0) {
      standings[bbIndex].played++;
      if (match.winner === 'BB') {
        standings[bbIndex].won++;
        standings[bbIndex].points += 3;
      } else {
        standings[bbIndex].lost++;
      }
    }
  });

  // Sort by points (descending)
  standings.sort((a, b) => b.points - a.points);

  // Assign ranks
  standings.forEach((standing, index) => {
    standing.rank = index + 1;
  });

  return standings;
}

// Generate knockout stage
export function generateKnockoutStage(poolGroups: PoolGroup[]): KnockoutRound[] {
  // Get top 2 from each pool (8 teams total)
  const qualifiedTeams: Pair[] = [];

  poolGroups.forEach(pool => {
    const standings = calculateStandings(pool);
    if (standings.length >= 2) {
      qualifiedTeams.push(standings[0].team);
      qualifiedTeams.push(standings[1].team);
    } else if (standings.length === 1) {
      qualifiedTeams.push(standings[0].team);
    }
  });

  // Ensure we have exactly 8 teams for knockout
  if (qualifiedTeams.length < 8) {
    console.warn(`Only ${qualifiedTeams.length} teams qualified. Need 8 for knockout.`);
  }

  const knockoutRounds: KnockoutRound[] = [];

  // Quarter-finals (Tứ kết)
  const quarterMatches: Match[] = [];

  // Seeding: 1st of pool A vs 2nd of pool D, etc.
  const seeding = [
    [0, 7], // 1st A vs 2nd D
    [2, 5], // 1st B vs 2nd C
    [4, 3], // 1st C vs 2nd B
    [6, 1]  // 1st D vs 2nd A
  ];

  seeding.forEach((pair, index) => {
    if (pair[0] < qualifiedTeams.length && pair[1] < qualifiedTeams.length) {
      const team1 = qualifiedTeams[pair[0]];
      const team2 = qualifiedTeams[pair[1]];

      quarterMatches.push({
        id: `quarter_${index}`,
        matchNumber: index + 1,
        pairAC: team1.type === 'AC' ? team1 : team2,
        pairBB: team1.type === 'BB' ? team1 : team2,
        startTime: 0,
        endTime: 0
      });
    }
  });

  knockoutRounds.push({
    roundName: 'Tứ kết',
    matches: quarterMatches
  });

  // Semi-finals (Bán kết)
  const semiMatches: Match[] = [
    {
      id: 'semi_0',
      matchNumber: 1,
      pairAC: { id: 'TBD_semi_0_ac', player1: { id: 'tbd', name: 'Thắng Tứ kết 1', group: 'A', tableId: '' }, player2: { id: 'tbd', name: '', group: 'C', tableId: '' }, type: 'AC' },
      pairBB: { id: 'TBD_semi_0_bb', player1: { id: 'tbd', name: 'Thắng Tứ kết 2', group: 'B', tableId: '' }, player2: { id: 'tbd', name: '', group: 'B', tableId: '' }, type: 'BB' },
      startTime: 0,
      endTime: 0
    },
    {
      id: 'semi_1',
      matchNumber: 2,
      pairAC: { id: 'TBD_semi_1_ac', player1: { id: 'tbd', name: 'Thắng Tứ kết 3', group: 'A', tableId: '' }, player2: { id: 'tbd', name: '', group: 'C', tableId: '' }, type: 'AC' },
      pairBB: { id: 'TBD_semi_1_bb', player1: { id: 'tbd', name: 'Thắng Tứ kết 4', group: 'B', tableId: '' }, player2: { id: 'tbd', name: '', group: 'B', tableId: '' }, type: 'BB' },
      startTime: 0,
      endTime: 0
    }
  ];

  knockoutRounds.push({
    roundName: 'Bán kết',
    matches: semiMatches
  });

  // Final (Chung kết)
  const finalMatch: Match = {
    id: 'final',
    matchNumber: 1,
    pairAC: { id: 'TBD_final_ac', player1: { id: 'tbd', name: 'Thắng Bán kết 1', group: 'A', tableId: '' }, player2: { id: 'tbd', name: '', group: 'C', tableId: '' }, type: 'AC' },
    pairBB: { id: 'TBD_final_bb', player1: { id: 'tbd', name: 'Thắng Bán kết 2', group: 'B', tableId: '' }, player2: { id: 'tbd', name: '', group: 'B', tableId: '' }, type: 'BB' },
    startTime: 0,
    endTime: 0
  };

  knockoutRounds.push({
    roundName: 'Chung kết',
    matches: [finalMatch]
  });

  return knockoutRounds;
}

// Calculate total match time
export function calculateMatchTimes(
  poolGroups: PoolGroup[],
  knockoutRounds: KnockoutRound[],
  matchDuration: number
): { poolGroups: PoolGroup[]; knockoutRounds: KnockoutRound[]; totalTime: number } {
  let currentTime = 0;

  // Pool stage
  const updatedPools = poolGroups.map(pool => {
    const updatedMatches = pool.matches.map(match => {
      const startTime = currentTime;
      const endTime = currentTime + matchDuration;
      currentTime = endTime;

      return {
        ...match,
        startTime,
        endTime
      };
    });

    return {
      ...pool,
      matches: updatedMatches
    };
  });

  // Knockout stage
  const updatedKnockout = knockoutRounds.map(round => {
    const updatedMatches = round.matches.map(match => {
      const startTime = currentTime;
      const endTime = currentTime + matchDuration;
      currentTime = endTime;

      return {
        ...match,
        startTime,
        endTime
      };
    });

    return {
      ...round,
      matches: updatedMatches
    };
  });

  return {
    poolGroups: updatedPools,
    knockoutRounds: updatedKnockout,
    totalTime: currentTime
  };
}
