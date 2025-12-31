// Parse Google Sheets URL to extract spreadsheet ID and gid
export function parseGoogleSheetsUrl(url: string): { spreadsheetId: string; gid: string } | null {
  try {
    // Pattern 1: /d/{spreadsheetId}/edit?gid={gid}
    // Pattern 2: /d/{spreadsheetId}/edit#gid={gid}
    const spreadsheetIdMatch = url.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
    const gidMatch = url.match(/[?#]gid=([0-9]+)/);

    if (!spreadsheetIdMatch) {
      return null;
    }

    const spreadsheetId = spreadsheetIdMatch[1];
    const gid = gidMatch ? gidMatch[1] : '0'; // Default to first sheet if no gid

    return { spreadsheetId, gid };
  } catch (error) {
    console.error('Error parsing Google Sheets URL:', error);
    return null;
  }
}

// Convert Google Sheets URL to CSV export URL
export function getGoogleSheetsCsvUrl(spreadsheetId: string, gid: string): string {
  return `https://docs.google.com/spreadsheets/d/${spreadsheetId}/export?format=csv&gid=${gid}`;
}

// Fetch CSV data from Google Sheets
export async function fetchGoogleSheetsData(url: string): Promise<string> {
  const parsed = parseGoogleSheetsUrl(url);

  if (!parsed) {
    throw new Error('URL Google Sheets không hợp lệ. Vui lòng kiểm tra lại.');
  }

  const csvUrl = getGoogleSheetsCsvUrl(parsed.spreadsheetId, parsed.gid);

  try {
    const response = await fetch(csvUrl, {
      method: 'GET',
      headers: {
        'Accept': 'text/csv'
      }
    });

    if (!response.ok) {
      if (response.status === 403 || response.status === 401) {
        throw new Error(
          'Không thể truy cập Google Sheets. Vui lòng đảm bảo:\n' +
          '1. File đã được chia sẻ công khai (Anyone with the link)\n' +
          '2. Link sharing settings: File > Share > Anyone with the link > Viewer'
        );
      }
      throw new Error(`Lỗi tải dữ liệu: ${response.status} ${response.statusText}`);
    }

    const csvText = await response.text();

    if (!csvText || csvText.trim().length === 0) {
      throw new Error('Google Sheets trống hoặc không có dữ liệu');
    }

    return csvText;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Lỗi không xác định khi tải Google Sheets');
  }
}
