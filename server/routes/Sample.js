const AuditLogger = require("../lib/AuditLogger.js");
const errorMiddleware = require("../lib/ErrorMiddleware.js");
const express = require("express");

module.exports = class RouteSample {
  constructor(models) {
    this.models = models;
    this.includes = {
      samples: [], // Define related models if needed
    };
  }

  private() {
    let router = express.Router();

    // Get all samples of a patient
    router.get(
      "/patient/:patientId",
      errorMiddleware(async (req, res) => {
        const samples = await this.models.Sample.findAll({
          where: { patientId: req.params.patientId },
        });
        res.status(200).json(samples);
      })
    );

    // Get all samples of a sample shipment
    router.get(
      "/sample-shipment/:sampleShipmentId",
      errorMiddleware(async (req, res) => {
        const samples = await this.models.Sample.findAll({
          where: { sampleShipmentId: req.params.sampleShipmentId },
        });
        res.status(200).json(samples);
      })
    );

    // Create a sample
    router.post(
      "/",
      global.jsonParser,
      errorMiddleware(async (req, res) => {
        const { visits, patientId, analysisId, quantitySent, ...sampleData } =
          req.body;

        // Validate required fields
        if (
          !patientId ||
          !analysisId ||
          !Array.isArray(visits) ||
          visits.length === 0 ||
          !quantitySent
        ) {
          return res
            .status(400)
            .json({
              message:
                "Missing required fields: patientId, analysisId, visits, or quantitySent",
            });
        }

        try {
          // Create the sample
          const sample = await this.models.Sample.create({
            ...sampleData,
            patientId,
            analysisId,
            quantitySent,
          });

          // Associate visits with the sample
          if (visits && visits.length > 0) {
            await sample.setVisits(visits);
          }

          // Audit trail
          if (req.user && req.user.id) {
            AuditLogger.logInstanceCreate(sample, req.user.id);
          }

          res.status(201).json(sample);
        } catch (error) {
          console.error("Error creating sample:", error);
          res.status(500).json({ message: "Failed to create sample" });
        }
      })
    );
    return router;
  }
};
