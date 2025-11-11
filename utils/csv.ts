interface CsvOptions {
    filename: string;
    headers: string[];
    data: (string | number)[][];
}

/**
 * Formats a single cell for CSV, handling commas and double quotes.
 * @param cellData The data for the cell.
 * @returns A CSV-formatted string.
 */
const formatCsvCell = (cellData: string | number): string => {
    // Ensure null/undefined values become empty strings
    const stringValue = String(cellData ?? '').replace(/"/g, '""'); // Escape double quotes
    return `"${stringValue}"`;
};

/**
 * Generates a CSV file from data and triggers a download in the browser.
 * @param {CsvOptions} options - The configuration for the CSV file.
 * @param {string} options.filename - The desired filename for the download.
 * @param {string[]} options.headers - An array of strings for the header row.
 * @param {(string | number)[][]} options.data - A 2D array of the data rows.
 */
export const exportToCsv = ({ filename, headers, data }: CsvOptions): void => {
    const csvRows: string[] = [];
    
    // Add headers, ensuring every header is formatted
    csvRows.push(headers.map(formatCsvCell).join(','));

    // Add data rows, ensuring every cell is formatted
    for (const row of data) {
        csvRows.push(row.map(formatCsvCell).join(','));
    }

    // Add a Byte Order Mark (BOM) for Excel compatibility with UTF-8 characters
    const bom = '\uFEFF';
    const csvContent = bom + csvRows.join('\n');

    // Use a Blob for better handling of character encoding and large files
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    
    // Use URL.createObjectURL for a more modern and memory-efficient approach
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", filename.endsWith('.csv') ? filename : `${filename}.csv`);
    link.style.visibility = 'hidden';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    // Clean up the URL object to free up memory
    URL.revokeObjectURL(url);
};
