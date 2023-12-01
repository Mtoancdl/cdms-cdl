const errorMiddleware = require("../lib/ErrorMiddleware.js");
const express = require("express");

module.exports = class RouteUser {
  constructor(models) {
    this.models = models;
    this.includes = {
      study: [],
    };
  }

  private() {
    let router = express.Router();

    // Get all studies
    router.get(
      "/",
      global.jsonParser,
      errorMiddleware(async (req, res) => {
        let listStudies = await this.models.Study.findAll({
          include: this.includes.study,
          order: [["id", "DESC"]],
        });
        res.status(200).json(listStudies);
      })
    );

    // Create a study
    router.post(
      "/",
      global.jsonParser,
      errorMiddleware(async (req, res) => {
        let studyCreated = await this.models.Study.create({
          cdlStudyCode: req.body.cdlStudyCode,
          sponsorStudyCode: req.body.sponsorStudyCode,
          status: req.body.status,
          sponsorId: req.body.sponsorId
        });
        res.status(200).json(studyCreated);
      })
    );

    // Get a study  
    router.get(
      "/:id",
      global.jsonParser,
      errorMiddleware(async (req, res) => {
        let study = await this.models.Study.findOne({
          where: { id: req.params.id },
          include: this.includes.study,
        });
        res.status(200).json(study);
      })
    );

    // Update a study
    router.put(
      "/:id",
      global.jsonParser,
      errorMiddleware(async (req, res) => {
        let studyUpdated = await this.models.Study.update(
          {
            cdlStudyCode: req.body.cdlStudyCode,
            sponsorStudyCode: req.body.sponsorStudyCode,
            status: req.body.status,
            sponsorId: req.body.sponsorId
          },
          { where: { id: req.params.id } }
        );
        res.status(200).json(studyUpdated);
      })
    );

    // Delete a study
    router.delete(
      "/:id",
      global.jsonParser,
      errorMiddleware(async (req, res) => {
        let studyDeleted = await this.models.Study.destroy({
          where: { id: req.params.id },
        });
        res.status(200).json(studyDeleted);
      })
    );

    return router;
  }
};
