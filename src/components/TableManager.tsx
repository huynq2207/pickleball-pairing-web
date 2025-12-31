import { useState } from 'react';
import { Table } from '../types';
import { CSVImporter } from './CSVImporter';
import { MemberList } from './MemberList';
import { BracketView } from './BracketView';
import { createPairs } from '../utils/pairingAlgorithm';
import { generatePoolStage, generateKnockoutStage, calculateMatchTimes } from '../utils/bracketGenerator';

interface TableManagerProps {
  table: Table;
  onChange: (table: Table) => void;
}

export function TableManager({ table, onChange }: TableManagerProps) {
  const [showBracket, setShowBracket] = useState(false);

  const handleMembersChange = (members: typeof table.members) => {
    onChange({ ...table, members });
  };

  const handleGenerateBracket = () => {
    // Create pairs
    const { acPairs, bbPairs, warnings } = createPairs(table.members);

    if (warnings.length > 0) {
      const proceed = window.confirm(
        `Phát hiện vấn đề:\n${warnings.join('\n')}\n\nBạn có muốn tiếp tục bốc cặp không?`
      );
      if (!proceed) return;
    }

    if (acPairs.length === 0 || bbPairs.length === 0) {
      alert('Không đủ thành viên để tạo cặp. Cần ít nhất 1 cặp AC và 1 cặp BB.');
      return;
    }

    // Generate pool stage
    const poolGroups = generatePoolStage(acPairs, bbPairs);

    // Generate knockout stage
    const knockoutRounds = generateKnockoutStage(poolGroups);

    // Calculate match times
    const { poolGroups: timedPools, knockoutRounds: timedKnockout, totalTime } = calculateMatchTimes(
      poolGroups,
      knockoutRounds,
      20 // 20 minutes per match
    );

    // Update table
    onChange({
      ...table,
      poolGroups: timedPools,
      knockoutRounds: timedKnockout
    });

    setShowBracket(true);

    // Show summary
    const totalMatches = timedPools.reduce((sum, pool) => sum + pool.matches.length, 0) +
      timedKnockout.reduce((sum, round) => sum + round.matches.length, 0);

    alert(
      `✅ Đã tạo lịch thi đấu!\n\n` +
      `Tổng số trận: ${totalMatches}\n` +
      `Thời gian: ${totalTime} phút (${Math.floor(totalTime / 60)}h ${totalTime % 60}m)\n` +
      `Vòng bảng: ${timedPools.reduce((sum, pool) => sum + pool.matches.length, 0)} trận\n` +
      `Vòng knockout: ${timedKnockout.reduce((sum, round) => sum + round.matches.length, 0)} trận`
    );
  };

  return (
    <div className="table-manager">
      <div className="table-header">
        <h2>🏓 BẢNG {table.name}</h2>
      </div>

      {!showBracket ? (
        <div className="setup-phase">
          <CSVImporter
            tableId={table.id}
            onImport={handleMembersChange}
          />

          <MemberList
            members={table.members}
            tableId={table.id}
            onChange={handleMembersChange}
          />

          {table.members.length > 0 && (
            <div className="action-buttons">
              <button
                type="button"
                className="btn btn-lg btn-primary"
                onClick={handleGenerateBracket}
              >
                🎲 Bốc cặp & Tạo lịch thi đấu
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="bracket-phase">
          <div className="phase-actions no-print">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setShowBracket(false)}
            >
              ← Quay lại chỉnh sửa
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleGenerateBracket}
            >
              🔄 Bốc lại
            </button>
          </div>

          <BracketView
            tableName={table.name}
            poolGroups={table.poolGroups}
            knockoutRounds={table.knockoutRounds}
          />
        </div>
      )}
    </div>
  );
}
