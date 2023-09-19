const errorMiddleware = require("../lib/ErrorMiddleware.js");
const express = require("express");

module.exports = class RouteUser {
  constructor(models) {
    this.models = models;
    this.includes = {
      center: [],
    };
  }

  private() {
    let router = express.Router();

    router.get(
      "/",
      global.jsonParser,
      errorMiddleware(async (req, res) => {
        let listCenters = await this.models.Center.findAll({
          include: this.includes.center,
          order: [["id", "DESC"]],
        });
        res.status(200).json(listCenters);
      })
    );

    router.post(
      "/",
      global.jsonParser,
      errorMiddleware(async (req, res) => {
        let centerCreated = await this.models.Center.create({
          name: req.body.name,
        });
        res.status(200).json(centerCreated);
      })
    );

    return router;
  }
};
