const errorMiddleware = require("../lib/ErrorMiddleware.js");
const express = require("express");

module.exports = class RouteUser {
  constructor(models) {
    this.models = models;
    this.includes = {
      shipment: [],
    };
  }

  private() {
    let router = express.Router();

// Create a supply for an order
router.post(
    "/",
    global.jsonParser,
    errorMiddleware(async (req, res) => {
      let shipmentCreated = await this.models.Shipment.create(
        req.body);
      res.status(200).json(shipmentCreated);
    })
  );

    return router;
  }
};
