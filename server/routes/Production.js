const errorMiddleware = require("../lib/ErrorMiddleware.js");
const express = require("express");

module.exports = class RouteUser {
  constructor(models) {
    this.models = models;
    this.includes = {
      production: [],
    };
  }

  private() {
    let router = express.Router();

    router.get(
      "/",
      global.jsonParser,
      errorMiddleware(async (req, res) => {
        let listProductions = await this.models.Production.findAll({
          include: this.includes.production,
          order: [["id", "DESC"]],
        });
        res.status(200).json(listProductions);
      })
    );

    router.post(
      "/",
      global.jsonParser,
      errorMiddleware(async (req, res) => {
        let productionCreated = await this.models.Production.create({
          name: req.body.name,
        });
        res.status(200).json(productionCreated);
      })
    );

    return router;
  }
};
