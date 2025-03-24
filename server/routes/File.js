const AuditLogger = require("../lib/AuditLogger.js");
const errorMiddleware = require("../lib/ErrorMiddleware.js");
const express = require("express");
const multer = require("multer");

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

    return router;
  }
};