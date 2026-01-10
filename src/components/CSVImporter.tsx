import { useState, useEffect } from 'react';
import type { Member, PairingFormat } from '../types';
import { parseCSV, downloadSampleCSV } from '../utils/csvParser';
import { fetchGoogleSheetsData } from '../utils/googleSheets';

interface CSVImporterProps {
  tableId: string;
  pairingFormat: PairingFormat;
  onImport: (members: Member[]) => void;
}

// Default Google Sheets URLs for each table
const DEFAULT_GOOGLE_SHEETS_URLS: Record<string, string> = {
  'VUI_KHOE': 'https://docs.google.com/spreadsheets/d/1dzWwVJu2XW3djGDb1O4ZeeA1skj3MBJLobDEk2fkT0g/edit?gid=1414684376#gid=1414684376',
  'SONG_KHOE': 'https://docs.google.com/spreadsheets/d/1dzWwVJu2XW3djGDb1O4ZeeA1skj3MBJLobDEk2fkT0g/edit?gid=1251213653#gid=1251213653'
};

export function CSVImporter({ tableId, pairingFormat, onImport }: CSVImporterProps) {
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<{ total: number; groupA: number; groupB: number; groupC: number; groupD: number } | null>(null);
  const [googleSheetsUrl, setGoogleSheetsUrl] = useState(DEFAULT_GOOGLE_SHEETS_URLS[tableId] || '');
  const [isLoading, setIsLoading] = useState(false);

  // Update URL when tableId changes (when switching tabs)
  useEffect(() => {
    setGoogleSheetsUrl(DEFAULT_GOOGLE_SHEETS_URLS[tableId] || '');
    setError(null);
    setPreview(null);
  }, [tableId]);

  const processCsvContent = (csvContent: string) => {
    try {
      const members = parseCSV(csvContent, tableId, pairingFormat);

      // Calculate preview
      const groupA = members.filter(m => m.group === 'A').length;
      const groupB = members.filter(m => m.group === 'B').length;
      const groupC = members.filter(m => m.group === 'C').length;
      const groupD = members.filter(m => m.group === 'D').length;

      setPreview({ total: members.length, groupA, groupB, groupC, groupD });
      setError(null);
      onImport(members);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Lỗi đọc dữ liệu CSV');
      setPreview(null);
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();

    reader.onload = (e) => {
      const csvContent = e.target?.result as string;
      processCsvContent(csvContent);
    };

    reader.readAsText(file);
  };

  const handleGoogleSheetsImport = async () => {
    if (!googleSheetsUrl.trim()) {
      setError('Vui lòng nhập link Google Sheets');
      return;
    }

    setIsLoading(true);
    setError(null);
    setPreview(null);

    try {
      const csvContent = await fetchGoogleSheetsData(googleSheetsUrl);
      processCsvContent(csvContent);
      // Keep the URL to allow easy reload (don't clear)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Lỗi tải Google Sheets');
      setPreview(null);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="csv-importer">
      <h3>Import danh sách thành viên</h3>

      <div className="import-actions">
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => downloadSampleCSV(pairingFormat)}
        >
          📥 Tải file mẫu CSV ({pairingFormat === '3-group' ? '3 nhóm' : '4 nhóm'})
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

      <div className="google-sheets-section">
        <div className="divider">
          <span>HOẶC</span>
        </div>

        <div className="google-sheets-input-group">
          <input
            type="text"
            placeholder="Dán link Google Sheets (public) tại đây..."
            value={googleSheetsUrl}
            onChange={(e) => setGoogleSheetsUrl(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleGoogleSheetsImport()}
            disabled={isLoading}
            className="google-sheets-input"
          />
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleGoogleSheetsImport}
            disabled={isLoading || !googleSheetsUrl.trim()}
          >
            {isLoading ? '⏳ Đang tải...' : '📊 Nhập từ Google Sheets'}
          </button>
        </div>

        <div className="google-sheets-help">
          <small>
            💡 <strong>Hướng dẫn:</strong> File Google Sheets phải được chia sẻ công khai (Anyone with the link)
          </small>
        </div>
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
          {pairingFormat === '3-group'
            ? `Tổng: ${preview.total} người (${preview.groupA}A, ${preview.groupB}B, ${preview.groupC}C)`
            : `Tổng: ${preview.total} người (${preview.groupA}A, ${preview.groupB}B, ${preview.groupC}C, ${preview.groupD}D)`
          }
        </div>
      )}
    </div>
  );
}
