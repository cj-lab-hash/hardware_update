import * as XLSX from "xlsx";

export async function parseHardwareExcel(file) {
  const buffer = await file.arrayBuffer();

  const text = new TextDecoder("utf-8").decode(buffer);

  let rows = [];

  // Detect HTML-based Excel exports
  if (
    /<table[\s>]/i.test(text) &&
    /<tr[\s>]/i.test(text)
  ) {
    const parser = new DOMParser();

    const document = parser.parseFromString(
      text,
      "text/html"
    );

    const tables = document.querySelectorAll("table");

    for (const table of tables) {
      const tableRows = Array.from(
        table.querySelectorAll("tr")
      ).map((tr) =>
        Array.from(tr.children)
          .filter((cell) =>
            ["TH", "TD"].includes(cell.tagName)
          )
          .map((cell) => cell.textContent.trim())
      );

      if (tableRows.length > 0) {
        rows = tableRows;
        break;
      }
    }
  } else {
    // Read actual Excel workbooks
    const workbook = XLSX.read(buffer, {
      type: "array",
    });

    for (const sheetName of workbook.SheetNames) {
      const sheet = workbook.Sheets[sheetName];

      const sheetRows = XLSX.utils.sheet_to_json(
        sheet,
        {
          header: 1,
          defval: "",
          raw: false,
        }
      );

      if (sheetRows.length > 0) {
        rows = sheetRows;
        break;
      }
    }
  }

  const normalize = (value) =>
    String(value ?? "")
      .replace(/\u00A0/g, " ")
      .trim()
      .toUpperCase()
      .replace(/\s+/g, "_");

  const requiredColumns = [
    "BARCODE",
    "NAME",
    "HW_TYPE",
  ];

  const headerIndex = rows.findIndex((row) => {
    const headers = row.map(normalize);

    return requiredColumns.every((column) =>
      headers.includes(column)
    );
  });

  if (headerIndex === -1) {
    throw new Error(
      "Could not find BARCODE, NAME, and HW_TYPE columns."
    );
  }

  const headers = rows[headerIndex].map(normalize);

  const records = rows
    .slice(headerIndex + 1)
    .map((row) => {
      const record = {};

      headers.forEach((header, index) => {
        if (header) {
          record[header] = row[index] ?? "";
        }
      });

      return record;
    });

  return records
    .filter((row) =>
      String(row.BARCODE ?? "").trim()
    )
    .map((row, index) => ({
      id: index + 1,
      barcode: String(row.BARCODE ?? "").trim(),
      name: String(row.NAME ?? "").trim(),
      hardwareType: String(row.HW_TYPE ?? "").trim(),
      location: String(row.LOCATION ?? "").trim(),
      status: String(row.STAT ?? "").trim(),
      operator: String(row.OPER_NAME ?? "").trim(),
      system: String(row.SYSTEM ?? "").trim(),
      cabinet: String(row.CABINET ?? "").trim(),
      drawer: String(row.DRAWER ?? "").trim(),
      slot: String(row.SLOT ?? "").trim(),
      selected: false,
    }));
}