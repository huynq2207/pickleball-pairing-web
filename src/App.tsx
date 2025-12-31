import { useState } from 'react';
import './App.css';
import type { Table } from './types';
import { TableManager } from './components/TableManager';

function App() {
  const [tables, setTables] = useState<Table[]>([
    {
      id: 'VUI_KHOE',
      name: 'VUI KHOẺ',
      members: [],
      poolGroups: [],
      knockoutRounds: [],
      pairingFormat: '4-group',
      poolCount: 4
    },
    {
      id: 'SONG_KHOE',
      name: 'SỐNG KHOẺ',
      members: [],
      poolGroups: [],
      knockoutRounds: [],
      pairingFormat: '4-group',
      poolCount: 4
    }
  ]);

  const [activeTableIndex, setActiveTableIndex] = useState(0);

  const handleTableChange = (index: number, updatedTable: Table) => {
    const newTables = [...tables];
    newTables[index] = updatedTable;
    setTables(newTables);
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>🏓 Hệ thống Bốc cặp Pickleball</h1>
        <p className="subtitle">Hỗ trợ: 3 nhóm (A-C vs B-B) & 4 nhóm (A-C vs B-D) | Format: Vòng bảng + Knockout</p>
      </header>

      <div className="table-tabs no-print">
        {tables.map((table, index) => (
          <button
            key={table.id}
            className={`tab-button ${activeTableIndex === index ? 'active' : ''}`}
            onClick={() => setActiveTableIndex(index)}
          >
            Bảng {table.name}
          </button>
        ))}
      </div>

      <div className="tables-container">
        <TableManager
          table={tables[activeTableIndex]}
          onChange={(updatedTable) => handleTableChange(activeTableIndex, updatedTable)}
        />
      </div>

      <footer className="app-footer no-print">
        <p>
          Hệ thống bốc cặp Pickleball - Format: A-C vs B-B
        </p>
      </footer>
    </div>
  );
}

export default App;
