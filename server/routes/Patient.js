const AuditLogger = require("../lib/AuditLogger.js");
const errorMiddleware = require("../lib/ErrorMiddleware.js");
const express = require("express");

module.exports = class RouteUser {
  constructor(models) {
    this.models = models;
    this.includes = {
      patients: [],
    };
  }

  private() {
    let router = express.Router();

    // Create a patient
    router.post(
      "/",
      global.jsonParser,
      errorMiddleware(async (req, res) => {
        const { number, centerId } = req.body;

        let patientCreated = await this.models.Patient.create({
          number,
          centerId,
        });

        // Audit trail
        AuditLogger.logInstanceCreate(patientCreated, req.user.id);

        res.status(200).json(patientCreated);
      })
    );

    //get all patients by center
    router.get(
      "/center/:centerId",
      errorMiddleware(async (req, res) => {
        const { centerId } = req.params;

        // Find all patients for the given center
        const patients = await this.models.Patient.findAll({
          where: { centerId },
        });

        res.status(200).json(patients);
      })
    );

    return router;
  }
};
