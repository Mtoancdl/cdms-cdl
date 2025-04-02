const fs = require("fs");
const path = require("path");

const sharedFolderPath = "/mnt/DB100030/EXECUTION_EXPORT/Labmatrix/archive";

const listFiles = () => {
  return new Promise((resolve, reject) => {
    console.log(`Attempting to read files from: ${sharedFolderPath}`); 

    fs.readdir(sharedFolderPath, (err, files) => {
      if (err) {
        console.error(`Error reading directory: ${err.message}`); 
        return reject(`Unable to read directory: ${err.message}`);
      }

      // Filter files to only supported types (e.g., PDF, Excel, Word)
      const supportedExtensions = [".pdf", ".xlsx", ".xls", ".docx", ".doc"];
      const filteredFiles = files.filter((file) =>
        supportedExtensions.includes(path.extname(file).toLowerCase())
      );

      resolve(filteredFiles);
    });
  });
};

// file download
const getFilePath = (fileName) => {
  return new Promise((resolve, reject) => {
    const filePath = path.join(sharedFolderPath, fileName);

    // Check if file exists
    fs.access(filePath, fs.constants.F_OK, (err) => {
      if (err) {
        console.error(`File not found: ${filePath}`);
        return reject(`File not found: ${fileName}`);
      }

      resolve(filePath);
    });
  });
};

module.exports = { listFiles, getFilePath };