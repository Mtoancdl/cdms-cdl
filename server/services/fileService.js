const fs = require("fs");
const path = require("path");

// deployment path
const sharedFolderPath = "/mnt"

const listFiles = (exportPath) => {
  return new Promise((resolve, reject) => {
    const fullExportPath = path.join(sharedFolderPath, exportPath);
    console.log(`Attempting to read files from: ${fullExportPath}`);

    fs.readdir(fullExportPath, (err, files) => {
      if (err) {
        console.error(`Error reading directory: ${err.message}`);
        return reject(`Unable to read directory: ${err.message}`);
      }

      // Filter files to only supported types (PDF, Excel, Word)
      const supportedExtensions = [".pdf", ".xlsx", ".xls", ".docx", ".doc"];
      const filteredFiles = files.filter((file) =>
        supportedExtensions.includes(path.extname(file).toLowerCase())
      );

      const fileDetailsPromises = filteredFiles.map((file) => {
        const filePath = path.join(fullExportPath, file);

        return new Promise((resolveFile, rejectFile) => {
          fs.stat(filePath, (err, stats) => {
            if (err) {
              console.error(
                `Error accessing file: ${filePath} - ${err.message}`
              );
              return resolveFile(null);
            }

            resolveFile({
              name: file,
              lastModified: stats.mtime, // Last modified time
            });
          });
        });
      });

      Promise.all(fileDetailsPromises)
        .then((fileDetails) => {
          resolve(fileDetails.filter((file) => file !== null));
        })
        .catch((error) => {
          reject(`Error processing files: ${error.message}`);
        });
    });
  });
};

const getFilePath = (exportPath, fileName) => {
  return new Promise((resolve, reject) => {
    const filePath = path.join(sharedFolderPath, exportPath, fileName); // Include exportPath in the file path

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
