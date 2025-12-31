import type { Member, Group, Match, PairingFormat } from '../types';

export function parseCSV(csvContent: string, tableId: string, format: PairingFormat): Member[] {
  const lines = csvContent.trim().split('\n');
  const members: Member[] = [];

  // Detect if first line is a header
  let startIndex = 0;
  if (lines.length > 0) {
    const firstLine = lines[0].trim().toLowerCase();
    const parts = firstLine.split(',').map(p => p.trim().toLowerCase());

    // Check if first line looks like a header
    // Common headers: "Tên,Nhóm", "Name,Group", "tên,nhóm", etc.
    const isHeader =
      (parts[0].includes('tên') || parts[0].includes('name') || parts[0] === 'ten') &&
      (parts[1].includes('nhóm') || parts[1].includes('group') || parts[1] === 'nhom');

    if (isHeader) {
      startIndex = 1; // Skip header row
    }
  }

  for (let i = startIndex; i < lines.length; i++) {
    const line = lines[i];

    // Skip empty lines
    if (!line.trim()) continue;

    const parts = line.split(',').map(p => p.trim());

    // Validate format
    if (parts.length < 2) {
      throw new Error(`Dòng ${i + 1}: Thiếu cột. Cần format: Tên,Nhóm`);
    }

    const [name, groupStr] = parts;

    // Skip if name is empty
    if (!name) continue;

    // Validate group
    const validGroups = format === '3-group' ? ['A', 'B', 'C'] : ['A', 'B', 'C', 'D'];
    if (!validGroups.includes(groupStr.toUpperCase())) {
      const expectedGroups = format === '3-group' ? 'A, B, hoặc C' : 'A, B, C, hoặc D';
      throw new Error(`Dòng ${i + 1}: Nhóm phải là ${expectedGroups}. Nhận được: ${groupStr}`);
    }

    members.push({
      id: `${tableId}_${Date.now()}_${i}`,
      name: name.trim(),
      group: groupStr.toUpperCase() as Group,
      tableId
    });
  }

  return members;
}

export function generateSampleCSV(format: PairingFormat): string {
  if (format === '3-group') {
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
  } else {
    const sample = [
      'Tên,Nhóm',
      'Nguyễn Văn A,A',
      'Trần Văn B,A',
      'Lê Văn C,B',
      'Phạm Văn D,B',
      'Hoàng Văn E,C',
      'Vũ Văn F,C',
      'Mai Văn G,D',
      'Đỗ Văn H,D',
    ];
    return sample.join('\n');
  }
}

export function downloadSampleCSV(format: PairingFormat) {
  const csvContent = generateSampleCSV(format);
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);

  const filename = `mau_danh_sach_${format === '3-group' ? '3_nhom' : '4_nhom'}.csv`;

  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function exportMatchesToCSV(matches: Match[], tableName: string) {
  const lines = ['STT,Thời gian,Đội 1,Đội 2'];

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
