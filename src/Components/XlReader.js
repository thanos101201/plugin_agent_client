import * as XLSX from "xlsx";

/**
 * Reads an Excel or CSV file and returns its contents as JSON (array of rows)
 * @param {File} file - The uploaded file
 * @returns {Promise<Array>} Parsed data as an array of arrays
 */
const XlReader = async (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (event) => {
      try {
        const binaryStr = event.target.result;

        // Let SheetJS read the file (works for xls, xlsx, csv)
        const workbook = XLSX.read(binaryStr, { type: "binary" });

        // Take the first sheet
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];

        // Convert to array of arrays (header: 1 keeps raw rows)
        const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

        resolve(jsonData);
      } catch (error) {
        reject(error);
      }
    };

    reader.onerror = (error) => reject(error);

    reader.readAsBinaryString(file);
  });
};

export default XlReader;
