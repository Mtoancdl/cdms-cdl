const AuditLogger = require("../lib/AuditLogger.js");
const errorMiddleware = require("../lib/ErrorMiddleware.js");
const express = require("express");

module.exports = class RouteUser {
  constructor(models) {
    this.models = models;
    this.includes = {
      temperatures: [],
    };
  }

  private() {
    let router = express.Router();

    //get all temperatures
    router.get(
      "/",
      errorMiddleware(async (req, res) => {
        let temperatures = await this.models.Temperature.findAll();
        res.status(200).json(temperatures);
      })
    );

    return router;
  }
};
