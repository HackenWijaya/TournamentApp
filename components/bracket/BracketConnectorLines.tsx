// components/bracket/BracketConnectorLines.tsx
import React, { useMemo } from 'react';

interface TournamentMatch {
  id: string;
  round: number;
  player1: { id: string; name: string } | null;
  player2: { id: string; name: string } | null;
  winner: { id: string; name: string } | null;
  player1Id?: string;
  player1Name?: string;
  player2Id?: string;
  player2Name?: string;
  winnerId?: string;
  winnerName?: string;
}

interface BracketConnectorLinesProps {
  matches: TournamentMatch[];
  rounds: number;
  maxMatchesInRound: number;
}

const BracketConnectorLines: React.FC<BracketConnectorLinesProps> = ({ 
  matches, 
  rounds,
  maxMatchesInRound
}) => {
  // Group matches by round
  const groupedMatches = useMemo(() => {
    const roundsObj: Record<number, TournamentMatch[]> = {};
    matches.forEach(match => {
      if (!roundsObj[match.round]) roundsObj[match.round] = [];
      roundsObj[match.round].push(match);
    });
    return roundsObj;
  }, [matches]);

  // Generate connector lines between matches
  const connectorLines = useMemo(() => {
    const lines = [];
    const columnWidth = 220; // Width of each column
    const matchHeight = 100; // Height of each match
    const gap = 40; // Gap between matches
    
    // For each round except the last one
    for (let round = 1; round < rounds; round++) {
      const currentMatches = groupedMatches[round] || [];
      const nextMatches = groupedMatches[round + 1] || [];
      
      // Draw lines from current round to next round
      currentMatches.forEach((match, index) => {
        // Calculate position of current match
        const currentX = round * (columnWidth + gap) - gap;
        const currentY = index * (matchHeight + gap) + matchHeight / 2;
        
        // Find the corresponding match in the next round
        const nextMatchIndex = Math.floor(index / 2);
        if (nextMatchIndex < nextMatches.length) {
          const nextMatch = nextMatches[nextMatchIndex];
          const nextX = (round + 1) * (columnWidth + gap) - gap;
          const nextY = nextMatchIndex * (matchHeight + gap) * 2 + matchHeight / 2;
          
          // Horizontal line from current match to next column
          lines.push(
            <line
              key={`horizontal-${round}-${index}`}
              x1={currentX}
              y1={currentY}
              x2={nextX - 20}
              y2={currentY}
              stroke="#334155"
              strokeWidth="2"
              className="connector-line horizontal-line"
            />
          );
          
          // Vertical line connecting to next match
          lines.push(
            <line
              key={`vertical-${round}-${index}`}
              x1={nextX - 20}
              y1={currentY}
              x2={nextX - 20}
              y2={nextY}
              stroke="#334155"
              strokeWidth="2"
              className="connector-line vertical-line"
            />
          );
          
          // Horizontal line to next match
          lines.push(
            <line
              key={`horizontal-to-next-${round}-${index}`}
              x1={nextX - 20}
              y1={nextY}
              x2={nextX}
              y2={nextY}
              stroke="#334155"
              strokeWidth="2"
              className="connector-line horizontal-line"
            />
          );
        }
      });
    }
    
    return lines;
  }, [groupedMatches, rounds]);
  
  return (
    <div className="connector-lines-container">
      <svg 
        width="100%" 
        height="100%"
        className="connector-lines-svg"
      >
        {connectorLines}
      </svg>
      
      <style jsx>{`
        .connector-lines-container {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          pointer-events: none;
          z-index: 0;
        }
        
        .connector-lines-svg {
          position: absolute;
          top: 0;
          left: 0;
        }
        
        .connector-line {
          stroke: #334155;
          stroke-width: 2;
        }
        
        .horizontal-line {
          stroke: #475569;
        }
        
        .vertical-line {
          stroke: #475569;
        }
      `}</style>
    </div>
  );
};

export default BracketConnectorLines;