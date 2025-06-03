const AuditLogger = require("../lib/AuditLogger.js");
const errorMiddleware = require("../lib/ErrorMiddleware.js");
const express = require("express");

module.exports = class RouteUser {
  constructor(models) {
    this.models = models;
    this.includes = {
      sampleShipmentOrders: [],
    };
  }

  private() {
    let router = express.Router();

    //get all sampleShipmentOrders
    router.get("/", async (req, res) => {
      try {
        const sampleShipmentOrders =
          await this.models.SampleShipmentOrder.findAll({
            include: this.includes.sampleShipmentOrders,
          });
        res.status(200).json(sampleShipmentOrders);
      } catch (error) {
        errorMiddleware(res, error);
      }
    });

    //get sampleShipmentOrder by id
    router.get("/:id", async (req, res) => {
      try {
        const sampleShipmentOrder =
          await this.models.SampleShipmentOrder.findByPk(req.params.id, {
            include: this.includes.sampleShipmentOrders,
          });
        if (!sampleShipmentOrder) {
          return res
            .status(404)
            .json({ message: "Sample Shipment Order not found" });
        }
        res.status(200).json(sampleShipmentOrder);
      } catch (error) {
        errorMiddleware(res, error);
      }
    });

    router.post(
      "/",
      global.jsonParser,
      errorMiddleware(async (req, res) => {
        try {
          const { sampleIds, sampleShipmentId, ...shipmentOrderData } =
            req.body;
          const shipmentOrder = await this.models.SampleShipmentOrder.create({
            ...shipmentOrderData,
            sampleShipmentId,
          });

          if (sampleIds && sampleIds.length > 0) {
            await shipmentOrder.setSamples(sampleIds);
          }

          if (sampleShipmentId) {
            await this.models.SampleShipment.update(
              { status: "waiting for pickup" },
              { where: { id: sampleShipmentId } }
            );
          }
          res.status(201).json(shipmentOrder);
        } catch (error) {
          console.error("Error in POST /sampleshipmentorder:", error);
          errorMiddleware(res, error);
        }
      })
    );
    return router;
  }
};
