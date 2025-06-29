
export interface TableCell {
  text: string;
  row: number;
  col: number;
}

export interface DetectedTable {
  cells: TableCell[];
  rows: number;
  cols: number;
}

export const detectTables = (text: string): DetectedTable[] => {
  const tables: DetectedTable[] = [];
  const lines = text.split('\n').filter(line => line.trim().length > 0);
  
  let currentTable: TableCell[] = [];
  let rowIndex = 0;
  let maxCols = 0;
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    
    // Detect table-like patterns (multiple spaces, tabs, or common separators)
    const separators = ['\t', '  ', ' | ', '|', ','];
    let foundSeparator = '';
    let cellCount = 1;
    
    for (const sep of separators) {
      const parts = line.split(sep);
      if (parts.length > cellCount) {
        cellCount = parts.length;
        foundSeparator = sep;
      }
    }
    
    // If we found a potential table row (more than 2 columns)
    if (cellCount >= 2 && foundSeparator) {
      const cells = line.split(foundSeparator).map(cell => cell.trim()).filter(cell => cell.length > 0);
      
      cells.forEach((cellText, colIndex) => {
        if (cellText.length > 0) {
          currentTable.push({
            text: cellText,
            row: rowIndex,
            col: colIndex
          });
        }
      });
      
      maxCols = Math.max(maxCols, cells.length);
      rowIndex++;
    } else {
      // End of table - save it if it has enough rows
      if (currentTable.length > 0 && rowIndex >= 2) {
        tables.push({
          cells: currentTable,
          rows: rowIndex,
          cols: maxCols
        });
      }
      // Reset for next table
      currentTable = [];
      rowIndex = 0;
      maxCols = 0;
    }
  }
  
  // Don't forget the last table
  if (currentTable.length > 0 && rowIndex >= 2) {
    tables.push({
      cells: currentTable,
      rows: rowIndex,
      cols: maxCols
    });
  }
  
  return tables;
};

export const tableToCSV = (table: DetectedTable): string => {
  const grid: string[][] = Array(table.rows).fill(null).map(() => Array(table.cols).fill(''));
  
  // Fill the grid
  table.cells.forEach(cell => {
    if (cell.row < table.rows && cell.col < table.cols) {
      grid[cell.row][cell.col] = cell.text;
    }
  });
  
  // Convert to CSV
  return grid.map(row => 
    row.map(cell => `"${cell.replace(/"/g, '""')}"`).join(',')
  ).join('\n');
};
