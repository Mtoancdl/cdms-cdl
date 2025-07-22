const AuditLogger = require("../lib/AuditLogger.js");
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

        // Check if the status is not "draft"
        if (shipmentData.status !== "draft") {
          // Find the order
          const order = await this.models.Order.findByPk(orderId);
          if (!order) {
            return res.status(404).json({ error: "Order not found" });
          }

          // Check for existing draft shipment for the same order
          const existingDraftShipment = await this.models.Shipment.findOne({
            where: {
              draftOrder: orderId,
              status: "draft",
            },
          });

          // If a draft shipment exists, delete it
          if (existingDraftShipment) {
            await existingDraftShipment.destroy();
            AuditLogger.logInstanceDelete(existingDraftShipment, req.user.id);
          }

          // Associate shipment + order
          await order.addShipment(shipmentCreated);
        }

        // Audit trail
        AuditLogger.logInstanceCreate(shipmentCreated, req.user.id);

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
            {
              model: this.models.Production,
              as: "productions",
              include: [
                {
                  model: this.models.Protocol,
                  attributes: ["id", "reference"],
                  through: { attributes: [] },
                },
              ],
            },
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

    // get a draft shipment by order id
    router.get(
      "/draft/:orderId",
      errorMiddleware(async (req, res) => {
        const shipment = await this.models.Shipment.findOne({
          where: {
            draftOrder: req.params.orderId,
            status: "draft",
          },
        });
        if (!shipment) {
          return res.status(200).json([]);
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
        const {
          deliveryDate,
          status,
          confirmedDeliveryDate,
          receivedById,
          comment,
          preparationDate,
          carrier,
          carrierOrderDate,
          sendingDate,
          packingSlip,
          draftData,
        } = req.body;

        // Find the shipment by id
        const shipment = await this.models.Shipment.findByPk(id);
        if (!shipment) {
          return res.status(404).json({ error: "Shipment not found" });
        }

        if (shipment.status === "draft" && draftData) {
          shipment.draftData = draftData;
        }

        // Update the shipment
        if (deliveryDate) {
          shipment.deliveryDate = deliveryDate;
          shipment.status = "delivered"; // update status when deliveryDate is present
        }

        if (confirmedDeliveryDate) {
          shipment.confirmedDeliveryDate = confirmedDeliveryDate;
          shipment.status = "received"; // update status when confirmedDeliveryDate is present

          // Use the existing receivedById if not provided in the request
          if (!receivedById && !shipment.receivedById) {
            return res.status(400).json({
              error:
                "receivedById must not be null when confirmedDeliveryDate is present",
            });
          }

          shipment.receivedById = receivedById || shipment.receivedById;
        }

        const updateShipmentFields = (shipment, fields) => {
          Object.keys(fields).forEach((key) => {
            if (fields[key] !== undefined) {
              shipment[key] = fields[key];
            }
          });
        };

        const fieldsToUpdate = {
          status,
          comment,
          preparationDate,
          carrier,
          carrierOrderDate,
          sendingDate,
          packingSlip,
        };

        updateShipmentFields(shipment, fieldsToUpdate);

        await shipment.save();
        AuditLogger.logInstanceUpdate(shipment, req.user.id);

        res.status(200).json(shipment);
      })
    );

    router.delete(
      "/:id",
      errorMiddleware(async (req, res) => {
        const shipment = await this.models.Shipment.findByPk(req.params.id);
        if (!shipment) {
          return res.status(404).json({ error: "Shipment not found" });
        }
        await shipment.destroy();
        AuditLogger.logInstanceDelete(shipment, req.user.id);
        res.status(200).json(shipment);
      })
    );

    return router;
  }
};
