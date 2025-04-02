const AuditLogger = require("../lib/AuditLogger.js");
const errorMiddleware = require("../lib/ErrorMiddleware.js");
const path = require("path");
const express = require("express");
const multer = require("multer");
const { listFiles, getFilePath } = require("../services/fileService");

module.exports = class RouteFile {
  constructor(models) {
    this.models = models;
    this.includes = {
      file: [],
    };
  }

  private() {
    let router = express.Router();

    const upload = multer({ dest: "uploads/" }); 

    // Create file
    router.post(
      "/",
      upload.single("file"),
      errorMiddleware(async (req, res) => {
        const { airwaybill, uploadedBy } = req.body;

        if (!req.file) {
          return res.status(400).json({ error: "File is required" });
        }
        if (!uploadedBy) {
          return res.status(400).json({ error: "UploadedBy is required" });
        }

        // Extract file metadata
        const fileData = {
          name: req.file.originalname,
          path: req.file.path,
          size: req.file.size,
          mimetype: req.file.mimetype,
          uploadedBy,
          airwaybill,
        };

        let fileCreated = await this.models.file.create(fileData);

        AuditLogger.logInstanceCreate(fileCreated, req.user?.id || "system");

        res.status(200).json(fileCreated);
      })
    );

    // get files of ennov export
    router.get("/:study/ennov", async (req, res) => {
      const { study } = req.params;
    
      try {
        const files = await listFiles(study);
        res.status(200).json({ files });
      } catch (error) {
        res.status(500).json({ error: error.message });
      }
    });

    router.get("/test-files", async (req, res) => {
      try {
        const files = await listFiles();
        res.status(200).json({ files });
      } catch (error) {
        res.status(500).json({ error: error.message });
      }
    });

    // Download file
    router.get("/:fileName", async (req, res) => {
      const { fileName } = req.params;
    
      try {
        // Get the full file path from the service
        const filePath = await getFilePath(fileName);
    
        // Send the file to the client
        res.download(filePath, fileName, (err) => {
          if (err) {
            console.error(`Error downloading file: ${err.message}`);
            res.status(500).json({ error: "Failed to download file" });
          }
        });
      } catch (error) {
        console.error(`Error in download route: ${error}`);
        res.status(404).json({ error: error });
      }
    });
    return router;
  }
};