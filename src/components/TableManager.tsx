import { useState } from 'react';
import type { Table, PairingFormat } from '../types';
import { CSVImporter } from './CSVImporter';
import { MemberList } from './MemberList';
import { BracketView } from './BracketView';
import { PoolStageView } from './PoolStageView';
import { createPairs } from '../utils/pairingAlgorithm';
import { generatePoolStage, generateKnockoutStage, calculateMatchTimes } from '../utils/bracketGenerator';

interface TableManagerProps {
  table: Table;
  onChange: (table: Table) => void;
}

export function TableManager({ table, onChange }: TableManagerProps) {
  const [showBracket, setShowBracket] = useState(false);
  const [viewMode, setViewMode] = useState<'pool' | 'knockout'>('pool'); // Default to pool stage view

  const handleFormatChange = (newFormat: PairingFormat) => {
    // Check if any member has group D
    const hasGroupD = table.members.some(m => m.group === 'D');

    if (newFormat === '3-group' && hasGroupD) {
      alert('Không thể chuyển sang format 3 nhóm khi có thành viên nhóm D. Vui lòng xóa hoặc chuyển họ sang nhóm khác.');
      return;
    }

    // Confirm if has members
    if (table.members.length > 0) {
      const proceed = window.confirm('Đổi format sẽ reset bracket. Bạn có muốn tiếp tục không?');
      if (!proceed) return;
    }

    onChange({
      ...table,
      pairingFormat: newFormat,
      poolGroups: [],
      knockoutRounds: []
    });
    setShowBracket(false);
  };

  const handleMembersChange = (members: typeof table.members) => {
    onChange({ ...table, members });
  };

  const handleUpdatePoolMatch = (poolId: string, matchId: string, winner: 'AC' | 'BB') => {
    const updatedPools = table.poolGroups.map(pool => {
      if (pool.id === poolId) {
        return {
          ...pool,
          matches: pool.matches.map(match =>
            match.id === matchId ? { ...match, winner } : match
          )
        };
      }
      return pool;
    });

    onChange({
      ...table,
      poolGroups: updatedPools
    });
  };

  const handleGenerateBracket = () => {
    // Create pairs
    const { acPairs, bbPairs, bdPairs, warnings } = createPairs(table.members, table.pairingFormat);

    if (warnings.length > 0) {
      const proceed = window.confirm(
        `Phát hiện vấn đề:\n${warnings.join('\n')}\n\nBạn có muốn tiếp tục bốc cặp không?`
      );
      if (!proceed) return;
    }

    // Conditional validation based on format
    if (table.pairingFormat === '3-group') {
      if (acPairs.length === 0 || bbPairs.length === 0) {
        alert('Không đủ thành viên để tạo cặp. Cần ít nhất 1 cặp AC và 1 cặp BB.');
        return;
      }
    } else {
      if (acPairs.length === 0 || bdPairs.length === 0) {
        alert('Không đủ thành viên để tạo cặp. Cần ít nhất 1 cặp AC và 1 cặp BD.');
        return;
      }
    }

    // Generate pool stage
    const poolGroups = generatePoolStage(acPairs, bbPairs, bdPairs, table.pairingFormat);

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
    setViewMode('knockout'); // Tự động chuyển sang tab Knockout vì nó hiển thị cả vòng bảng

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
          <div className="format-selector">
            <h3>Chọn Format Ghép Đôi</h3>
            <div className="format-options">
              <button
                type="button"
                className={`format-option ${table.pairingFormat === '3-group' ? 'active' : ''}`}
                onClick={() => handleFormatChange('3-group')}
              >
                <div className="format-title">Format 3 Nhóm</div>
                <div className="format-desc">A-C vs B-B</div>
                <div className="format-rule">Cân bằng: A=C, B chẵn</div>
              </button>
              <button
                type="button"
                className={`format-option ${table.pairingFormat === '4-group' ? 'active' : ''}`}
                onClick={() => handleFormatChange('4-group')}
              >
                <div className="format-title">Format 4 Nhóm</div>
                <div className="format-desc">A-C vs B-D</div>
                <div className="format-rule">Cân bằng: A=C, B=D</div>
              </button>
            </div>
          </div>

          <CSVImporter
            tableId={table.id}
            pairingFormat={table.pairingFormat}
            onImport={handleMembersChange}
          />

          <MemberList
            members={table.members}
            tableId={table.id}
            pairingFormat={table.pairingFormat}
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

          <div className="view-mode-tabs no-print">
            <button
              type="button"
              className={`tab-button ${viewMode === 'pool' ? 'active' : ''}`}
              onClick={() => setViewMode('pool')}
            >
              📋 Vòng Bảng
            </button>
            <button
              type="button"
              className={`tab-button ${viewMode === 'knockout' ? 'active' : ''}`}
              onClick={() => setViewMode('knockout')}
            >
              🏆 Vòng Knockout
            </button>
          </div>

          {viewMode === 'pool' ? (
            <PoolStageView
              poolGroups={table.poolGroups}
              onUpdateMatch={handleUpdatePoolMatch}
            />
          ) : (
            <BracketView
              tableName={table.name}
              poolGroups={table.poolGroups}
              knockoutRounds={table.knockoutRounds}
            />
          )}
        </div>
      )}
    </div>
  );
}
