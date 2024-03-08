const errorMiddleware = require("../lib/ErrorMiddleware.js");
const express = require("express");
const AuditLogger = require("../lib/AuditLogger.js");

module.exports = class RouteUser {
  constructor(models) {
    this.models = models;
    this.includes = {
      supply: [],
    };
  }

  private() {
    let router = express.Router();

// Create a supply for an order
router.post(
    "/",
    global.jsonParser,
    errorMiddleware(async (req, res) => {
      let supplyCreated = await this.models.Supply.create(req.body);
      
      // Log the creation of the supply instance
      AuditLogger.logInstanceCreate(supplyCreated, req.user.id);

      res.status(200).json(supplyCreated);
    })
);

    return router;
  }
};
