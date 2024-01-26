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

// Create a shipment for an order
router.post(
  "/",
  global.jsonParser,
  errorMiddleware(async (req, res) => {
    const { orderId, ...shipmentData } = req.body;

    // Create the shipment
    let shipmentCreated = await this.models.Shipment.create(shipmentData);

    // Find the order
    const order = await this.models.Order.findByPk(orderId);
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    // Associate shipment + order
    await order.addShipment(shipmentCreated);

    res.status(200).json(shipmentCreated);
  })
);

    return router;
  }
};
