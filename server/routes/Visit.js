const AuditLogger = require("../lib/AuditLogger.js");
const isAdminMiddleware = require("../lib/IsAdminMiddleware.js");
const errorMiddleware = require("../lib/ErrorMiddleware.js");
const express = require("express");

module.exports = class RouteUser {
  constructor(models) {
    this.models = models;
    this.includes = {
      visits: [],
    };
  }

  private() {
    let router = express.Router();

    //get all visits by study id
    router.get(
      "/study/:studyId",
      errorMiddleware(async (req, res) => {
        let visits = await this.models.Visit.findAll({
          where: {
            studyId: req.params.studyId,
          },
        });
        res.status(200).json(visits);
      })
    );

    // create a new visit
    router.post(
      "/",
      global.jsonParser,
      errorMiddleware(async (req, res) => {
        const { name, studyId } = req.body;

        try {
          // Create the visit
          let visit = await this.models.Visit.create({ name, studyId });

          // Log the creation of the visit - audit trail
          AuditLogger.logInstanceCreate(visit, req.user.id);

          res.status(201).json(visit);
        } catch (error) {
          console.error("Error creating visit:", error); // Log the error
          res.status(500).json({ error: "Failed to create visit." });
        }
      })
    );

    // update a visit
    router.put(
      "/:id",
      global.jsonParser,
      errorMiddleware(async (req, res) => {
        let visit = await this.models.Visit.findByPk(req.params.id);
        if (!visit) {
          return res.status(404).json({ message: "Visit not found" });
        }

        const { name } = req.body;

        await visit.update({ name });

        // Log the update of the visit - audit trail
        AuditLogger.logInstanceUpdate(visit, req.user.id);

        res.status(200).json(visit);
      })
    );

    // delete a visit
    router.delete(
      "/:id",
      global.jsonParser,
      isAdminMiddleware,
      errorMiddleware(async (req, res) => {
        let visitToDelete = await this.models.Visit.findByPk(req.params.id);

        if (!visitToDelete) {
          return res.status(404).json({ message: "Visit not found" });
        }

        AuditLogger.logInstanceDelete(visitToDelete, req.user.id);

        await this.models.Visit.destroy({
          where: { id: req.params.id },
        });

        res.status(200).json({ message: "Visit deleted successfully" });
      })
    );

    return router;
  }
};
