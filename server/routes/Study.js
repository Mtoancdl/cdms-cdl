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

    router.post(
      "/",
      global.jsonParser,
      errorMiddleware(async (req, res) => {
        let studyCreated = await this.models.Study.create({
          name: req.body.name,
        });
        res.status(200).json(studyCreated);
      })
    );

    return router;
  }
};
