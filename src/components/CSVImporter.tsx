import { useState } from 'react';
import { Member } from '../types';
import { parseCSV, downloadSampleCSV } from '../utils/csvParser';

interface CSVImporterProps {
  tableId: string;
  onImport: (members: Member[]) => void;
}

export function CSVImporter({ tableId, onImport }: CSVImporterProps) {
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<{ total: number; groupA: number; groupB: number; groupC: number } | null>(null);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const csvContent = e.target?.result as string;
        const members = parseCSV(csvContent, tableId);

        // Calculate preview
        const groupA = members.filter(m => m.group === 'A').length;
        const groupB = members.filter(m => m.group === 'B').length;
        const groupC = members.filter(m => m.group === 'C').length;

        setPreview({ total: members.length, groupA, groupB, groupC });
        setError(null);
        onImport(members);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Lỗi đọc file CSV');
        setPreview(null);
      }
    };

    reader.readAsText(file);
  };

  return (
    <div className="csv-importer">
      <h3>Import danh sách thành viên</h3>

      <div className="import-actions">
        <button
          type="button"
          className="btn btn-secondary"
          onClick={downloadSampleCSV}
        >
          📥 Tải file mẫu CSV
        </button>

        <label className="btn btn-primary file-input-label">
          📂 Chọn file CSV
          <input
            type="file"
            accept=".csv"
            onChange={handleFileUpload}
            style={{ display: 'none' }}
          />
        </label>
      </div>

      {error && (
        <div className="alert alert-error">
          {error}
        </div>
      )}

      {preview && (
        <div className="alert alert-success">
          <strong>Đã import thành công!</strong>
          <br />
          Tổng: {preview.total} người ({preview.groupA}A, {preview.groupB}B, {preview.groupC}C)
        </div>
      )}
    </div>
  );
}
