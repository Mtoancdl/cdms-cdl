const AuditLogger = require("../lib/AuditLogger.js");
const errorMiddleware = require("../lib/ErrorMiddleware.js");
const express = require("express");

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

        AuditLogger.logInstanceCreate(supplyCreated, req.user.id);

        res.status(200).json(supplyCreated);
      })
    );

    router.put(
      "/:id",
      global.jsonParser,
      errorMiddleware(async (req, res) => {
        // Directly update the supply with the request body
        await this.models.Supply.update(req.body, {
          where: {
            id: req.params.id,
          },
        });

        // Get the updated supply
        let updatedSupply = await this.models.Supply.findOne({
          where: {
            id: req.params.id,
          },
          include: [
            {
              model: this.models.Material,
              attributes: ["id", "name", "type"],
            },
          ],
        });

        AuditLogger.logInstanceUpdate(updatedSupply, req.user.id);

        res.status(200).json(updatedSupply);
      })
    );

    return router;
  }
};
