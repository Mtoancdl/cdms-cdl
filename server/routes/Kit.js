const errorMiddleware = require("../lib/ErrorMiddleware.js");
const express = require("express");

module.exports = class RouteUser {
  constructor(models) {
    this.models = models;
    this.includes = {
      kit: [],
    };
  }

  private() {
    let router = express.Router();

    router.get(
      "/",
      global.jsonParser,
      errorMiddleware(async (req, res) => {
        let listKits = await this.models.StudyMaterial.findAll({
          include: this.includes.kit,
          order: [["id", "DESC"]],
        });
        res.status(200).json(listKits);
      })
    );

    router.post(
      "/",
      global.jsonParser,
      errorMiddleware(async (req, res) => {
        let kitCreated = await this.models.Kit.create({
          name: req.body.name,
        });
        res.status(200).json(kitCreated);
      })
    );

    return router;
  }
};
