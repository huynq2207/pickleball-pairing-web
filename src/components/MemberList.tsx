import { useState } from 'react';
import { Member, Group } from '../types';
import { getBalanceRecommendation } from '../utils/pairingAlgorithm';

interface MemberListProps {
  members: Member[];
  tableId: string;
  onChange: (members: Member[]) => void;
}

export function MemberList({ members, tableId, onChange }: MemberListProps) {
  const [newName, setNewName] = useState('');
  const [newGroup, setNewGroup] = useState<Group>('A');

  const groupA = members.filter(m => m.group === 'A');
  const groupB = members.filter(m => m.group === 'B');
  const groupC = members.filter(m => m.group === 'C');

  const balanceWarning = getBalanceRecommendation(members);

  const handleAdd = () => {
    if (!newName.trim()) return;

    const newMember: Member = {
      id: `${tableId}_${Date.now()}`,
      name: newName.trim(),
      group: newGroup,
      tableId
    };

    onChange([...members, newMember]);
    setNewName('');
  };

  const handleDelete = (id: string) => {
    onChange(members.filter(m => m.id !== id));
  };

  const handleChangeGroup = (id: string, newGroup: Group) => {
    onChange(members.map(m => m.id === id ? { ...m, group: newGroup } : m));
  };

  const renderGroup = (groupMembers: Member[], groupName: string, groupLetter: Group) => (
    <div className={`group-section group-${groupLetter.toLowerCase()}`}>
      <h4>Nhóm {groupLetter} ({groupMembers.length} người)</h4>
      <div className="member-list">
        {groupMembers.length === 0 ? (
          <p className="empty-message">Chưa có thành viên</p>
        ) : (
          groupMembers.map((member, index) => (
            <div key={member.id} className="member-item">
              <span className="member-number">{index + 1}.</span>
              <span className="member-name">{member.name}</span>
              <select
                value={member.group}
                onChange={(e) => handleChangeGroup(member.id, e.target.value as Group)}
                className="group-select"
              >
                <option value="A">A</option>
                <option value="B">B</option>
                <option value="C">C</option>
              </select>
              <button
                type="button"
                className="btn btn-sm btn-danger"
                onClick={() => handleDelete(member.id)}
              >
                Xóa
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );

  return (
    <div className="member-list-container">
      <h3>Danh sách thành viên</h3>

      <div className="add-member-form">
        <input
          type="text"
          placeholder="Nhập tên thành viên"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleAdd()}
        />
        <select value={newGroup} onChange={(e) => setNewGroup(e.target.value as Group)}>
          <option value="A">Nhóm A</option>
          <option value="B">Nhóm B</option>
          <option value="C">Nhóm C</option>
        </select>
        <button type="button" className="btn btn-primary" onClick={handleAdd}>
          Thêm
        </button>
      </div>

      {balanceWarning && (
        <div className="alert alert-warning">
          ⚠️ {balanceWarning}
        </div>
      )}

      <div className="groups-container">
        {renderGroup(groupA, 'A', 'A')}
        {renderGroup(groupB, 'B', 'B')}
        {renderGroup(groupC, 'C', 'C')}
      </div>

      <div className="summary">
        <strong>Tổng: {members.length} người</strong>
      </div>
    </div>
  );
}
