const AuditLogger = require("../lib/AuditLogger.js");
const errorMiddleware = require("../lib/ErrorMiddleware.js");
const express = require("express");

module.exports = class RouteUser {
  constructor(models) {
    this.models = models;
    this.includes = {
      analysis: [],
    };
  }

  private() {
    let router = express.Router();

    // Create an analysis
    router.post(
      "/",
      global.jsonParser,
      errorMiddleware(async (req, res) => {
        console.log(req.body);
        const { name, description, isPrimary, visits, temperatureId, studyId } = req.body;
    
        let analysisCreated = await this.models.Analysis.create({
          name,
          description,
          isPrimary,
          temperatureId, 
          studyId,
        });
    
        // Link the analysis to the visits
        if (visits && visits.length > 0) {
          const visitInstances = await this.models.Visit.findAll({
            where: { id: visits }, 
          });
          await analysisCreated.setVisits(visitInstances);
        }
    
        // Audit trail
        AuditLogger.logInstanceCreate(analysisCreated, req.user.id);
    
        res.status(200).json(analysisCreated);
      })
    );

    //get all analysis by study id
    router.get(
      "/study/:studyId",
      errorMiddleware(async (req, res) => {
        let analysis = await this.models.Analysis.findAll({
          where: {
            studyId: req.params.studyId,
          },
          include: [
            {
              model: this.models.Visit,
              as: "visits",
            },
            {
              model: this.models.Temperature,
              as: "Temperature",
            },
          ],
        });
        res.status(200).json(analysis);
      })
    );

    return router;
  }
};
