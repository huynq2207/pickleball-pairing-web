import { Member, Group, Match } from '../types';

export function parseCSV(csvContent: string, tableId: string): Member[] {
  const lines = csvContent.trim().split('\n');
  const members: Member[] = [];

  lines.forEach((line, index) => {
    // Skip empty lines
    if (!line.trim()) return;

    const parts = line.split(',').map(p => p.trim());

    // Validate format
    if (parts.length < 2) {
      throw new Error(`Dòng ${index + 1}: Thiếu cột. Cần format: Tên,Nhóm`);
    }

    const [name, groupStr] = parts;

    // Validate group
    if (!['A', 'B', 'C'].includes(groupStr.toUpperCase())) {
      throw new Error(`Dòng ${index + 1}: Nhóm phải là A, B, hoặc C. Nhận được: ${groupStr}`);
    }

    members.push({
      id: `${tableId}_${Date.now()}_${index}`,
      name: name.trim(),
      group: groupStr.toUpperCase() as Group,
      tableId
    });
  });

  return members;
}

export function generateSampleCSV(): string {
  const sample = [
    'Tên,Nhóm',
    'Nguyễn Văn A,A',
    'Trần Văn B,A',
    'Lê Văn C,B',
    'Phạm Văn D,B',
    'Hoàng Văn E,C',
    'Vũ Văn F,C',
  ];
  return sample.join('\n');
}

export function downloadSampleCSV() {
  const csvContent = generateSampleCSV();
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);

  link.setAttribute('href', url);
  link.setAttribute('download', 'mau_danh_sach_thanh_vien.csv');
  link.style.visibility = 'hidden';

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function exportMatchesToCSV(matches: Match[], tableName: string) {
  const lines = ['STT,Thời gian,Đội 1 (A-C),Đội 2 (B-B)'];

  matches.forEach(match => {
    const startHour = Math.floor(match.startTime / 60);
    const startMin = match.startTime % 60;
    const endHour = Math.floor(match.endTime / 60);
    const endMin = match.endTime % 60;

    const timeStr = `${startHour}:${startMin.toString().padStart(2, '0')} - ${endHour}:${endMin.toString().padStart(2, '0')}`;
    const team1 = `${match.pairAC.player1.name} & ${match.pairAC.player2.name}`;
    const team2 = `${match.pairBB.player1.name} & ${match.pairBB.player2.name}`;

    lines.push(`${match.matchNumber},${timeStr},${team1},${team2}`);
  });

  const csvContent = lines.join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);

  link.setAttribute('href', url);
  link.setAttribute('download', `lich_thi_dau_${tableName}.csv`);
  link.style.visibility = 'hidden';

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
