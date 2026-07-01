/**
 * Utility to export data to a CSV file.
 * @param {string[]} headers Array of column header titles
 * @param {object[]} rows Array of data objects
 * @param {string} filename The name of the downloaded file
 */
export function exportToCSV(headers, rows, filename) {
  // Convert headers and rows to CSV format
  const headerLine = headers.join(",");
  const rowLines = rows.map((row) =>
    headers
      .map((header) => {
        const val = row[header] !== undefined ? row[header] : "";
        // Escape quotes and commas in strings
        const cellString = typeof val === "string" ? val.replace(/"/g, '""') : String(val);
        return cellString.includes(",") || cellString.includes('"') || cellString.includes("\n")
          ? `"${cellString}"`
          : cellString;
      })
      .join(",")
  );

  const csvContent = [headerLine, ...rowLines].join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", `${filename}.csv`);
  link.style.visibility = "hidden";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
