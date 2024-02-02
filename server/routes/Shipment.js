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
          return res.status(404).json({ error: "Order not found" });
        }

        // Associate shipment + order
        await order.addShipment(shipmentCreated);

        res.status(200).json(shipmentCreated);
      })
    );


    // Get a shipment by id
    router.get(
      "/:id",
      errorMiddleware(async (req, res) => {
        const shipment = await this.models.Shipment.findByPk(req.params.id, {
          include: [
            ...this.includes.shipment,
            { model: this.models.Production, as: "productions" },
            {
              model: this.models.User,
              as: "receivedBy",
              attributes: ["name", "firstname", "email"], 
            },
            {
              model: this.models.User,
              as: "shippedBy",
              attributes: ["name", "firstname", "email"],
            },
          ],
        });
        if (!shipment) {
          return res.status(404).json({ error: "Shipment not found" });
        }
        res.status(200).json(shipment);
      })
    );

    // update shipment
    router.put(
      "/:id",
      global.jsonParser,
      errorMiddleware(async (req, res) => {
        const { id } = req.params;
        const { deliveryDate, status } = req.body;

        // Find the shipment by id
        const shipment = await this.models.Shipment.findByPk(id);
        if (!shipment) {
          return res.status(404).json({ error: "Shipment not found" });
        }

        // Update the shipment
        shipment.deliveryDate = deliveryDate;
        shipment.status = status;
        await shipment.save();

        res.status(200).json(shipment);
      })
    );
    return router;
  }
};
