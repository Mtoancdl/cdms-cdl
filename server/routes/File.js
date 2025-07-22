const AuditLogger = require("../lib/AuditLogger.js");
const errorMiddleware = require("../lib/ErrorMiddleware.js");
const path = require("path");
const express = require("express");
const multer = require("multer");
const { uploadToCloud } = require("../services/uploadFileService");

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
        const { data, uploadedBy } = req.body;
        const models = this.models;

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
          data: data ? JSON.parse(data) : null,
          uploadedAt: new Date(),
        };

        console.log("models keys:", Object.keys(models));
        console.log("models.file:", models.File);
        // 1. Create DB record
        let fileCreated = await models.File.create(fileData); 

        // 2. Upload to cloud
        try {
          await uploadToCloud(req.file);
        } catch (err) {
          console.error("Cloud upload failed:", err);
          return res.status(500).json({ error: "Cloud upload failed" });
        }

        // 3. Audit log
        AuditLogger.logInstanceCreate(fileCreated, req.user?.id || "system");

        res.status(200).json(fileCreated);
      })
    );

    // List of export files for a study
    router.get(
      "/list-files/:studyId",
      global.jsonParser, // Parse JSON request body
      errorMiddleware(async (req, res) => {
        const { studyId } = req.params;

        try {
          // Fetch the study from the database
          const study = await this.models.Study.findByPk(studyId);

          if (!study) {
            return res.status(404).json({ error: "Study not found" });
          }

          if (!study.hasExports) {
            return res
              .status(400)
              .json({ error: "This study does not have exports enabled." });
          }

          if (!study.exportPath) {
            return res
              .status(400)
              .json({ error: "Export path is not configured for this study." });
          }

          // List files from the export path
          const files = await listFiles(study.exportPath);
          res.status(200).json({ files });
        } catch (error) {
          console.error(`Error listing files: ${error.message}`);
          res.status(500).json({ error: error.message });
        }
      })
    );

    // Download file from exports
    router.get(
      "/:studyId/:fileName",
      global.jsonParser, // Parse JSON request body
      errorMiddleware(async (req, res) => {
        const { studyId, fileName } = req.params;

        try {
          // Fetch the study from the database
          const study = await this.models.Study.findByPk(studyId);

          if (!study) {
            return res.status(404).json({ error: "Study not found" });
          }

          if (!study.hasExports) {
            return res
              .status(400)
              .json({ error: "This study does not have exports enabled." });
          }

          if (!study.exportPath) {
            return res
              .status(400)
              .json({ error: "Export path is not configured for this study." });
          }

          const filePath = await getFilePath(study.exportPath, fileName);

          // Download the file
          res.download(filePath, fileName, (err) => {
            if (err) {
              console.error(`Error downloading file: ${err.message}`);
              res.status(500).json({ error: "Failed to download file" });
            }
          });
        } catch (error) {
          console.error(`Error in download route: ${error}`);
          res.status(404).json({ error: error.message });
        }
      })
    );
    return router;
  }
};
