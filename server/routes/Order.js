const errorMiddleware = require("../lib/ErrorMiddleware.js");
const express = require("express");
const Joi = require("joi");
const isAdminMiddleware = require("../lib/isAdminMiddleware.js");
const AuditLogger = require("../lib/AuditLogger.js");
const { sendOrderNotification } = require("../services/emailService.js");

module.exports = class RouteUser {
  constructor(models) {
    this.models = models;
    this.includes = {
      order: [],
    };
  }

  private() {
    let router = express.Router();

    // Joi schema for validation
    const orderSchema = Joi.object({
      status: Joi.string().required(),
      orderDate: Joi.date().required(),
      confirmationDate: Joi.date().allow(null),
      UserId: Joi.number().integer().required(),
      confirmedById: Joi.number().integer().allow(null),
      contactName: Joi.string().required(),
      contactEmail: Joi.string().email({ tlds: { allow: false } }).required(),
      hospital: Joi.string().required(),
      street: Joi.string().required(),
      zipcode: Joi.string().required(),
      floor: Joi.string().allow(""),
      building: Joi.string().allow(""),
      ward: Joi.string().allow(""),
      comment: Joi.string().allow(""),
      centerId: Joi.number().integer().required(),
      totalQuantity: Joi.number().integer().min(1),
      contactPhone: Joi.string().required(),
      isFirstSupply: Joi.boolean().required(),
      isDemokit: Joi.boolean().required(),
      shippingAddress: Joi.string().required(),
    });

    // Get all orders
    router.get(
      "/",
      global.jsonParser,
      errorMiddleware(async (req, res) => {
        let listOrders = await this.models.Order.findAll({
          include: [
            ...this.includes.order,
            {
              model: this.models.Shipment,
              as: "shipments",
              attributes: [
                "sendingDate",
                "deliveryDate",
                "carrier",
                "packingSlip",
                "confirmedDeliveryDate",
                "status",
                "shippedQuantity",
              ],
            },
            {
              model: this.models.Center,
              attributes: ["centerNumber"], // get the 'centerNumber'
              include: [
                {
                  model: this.models.Study,
                  attributes: ["id", "cdlStudyCode"], // get the 'name' of the study
                },
              ],
            },
          ],
          order: [["id", "DESC"]],
        });
        res.status(200).json(listOrders);
      })
    );

    // Get all orders by center
    router.get(
      "/center/:centerId",
      global.jsonParser,
      errorMiddleware(async (req, res, next) => {
        try {
          let centerId = req.params.centerId;
          let orders = await this.models.Order.findAll({
            where: { centerId: centerId },
            include: [
              ...this.includes.order,
              {
                model: this.models.Shipment,
                as: "shipments",
                attributes: [
                  "sendingDate",
                  "deliveryDate",
                  "carrier",
                  "packingSlip",
                  "confirmedDeliveryDate",
                  "status",
                  "shippedQuantity",
                ],
              },
              {
                model: this.models.Center,
                attributes: ["centerNumber"], // get the 'centerNumber'
                include: [
                  {
                    model: this.models.Study,
                    attributes: ["id", "cdlStudyCode", "sponsorStudyCode"], // get the 'name' of the study
                  },
                ],
              },
            ],
            order: [["id", "DESC"]],
          });
          res.status(200).json(orders);
        } catch (error) {
          console.log(error);
          next(error);
        }
      })
    );

    // Get all orders by study
    router.get(
      "/study/:studyId",
      global.jsonParser,
      errorMiddleware(async (req, res, next) => {
        let studyId = req.params.studyId;
        let orders = await this.models.Order.findAll({
          include: [
            ...this.includes.order,
            {
              model: this.models.Center,
              where: { studyId: studyId },
              attributes: ["centerNumber"], // get the 'centerNumber'
              include: [
                {
                  model: this.models.Study,
                  attributes: ["id", "cdlStudyCode", "sponsorStudyCode"], // get the 'name' of the study
                },
              ],
            },
            {
              model: this.models.Shipment,
              as: "shipments",
              attributes: [
                "sendingDate",
                "deliveryDate",
                "carrier",
                "packingSlip",
                "confirmedDeliveryDate",
                "status",
                "shippedQuantity",
              ],
            },
          ],
          order: [["id", "DESC"]],
        });
        res.status(200).json(orders);
      })
    );

    // Create an order
    router.post(
      "/",
      global.jsonParser,
      errorMiddleware(async (req, res, next) => {
        const { error } = orderSchema.validate(req.body);
        if (error) {
          console.log(error);
          return res.status(400).json({ error: error.details[0].message });
        }

        let orderCreated = await this.models.Order.create(req.body); // Create the order

        // Get the current date and format it as YYMMDD
        let date = new Date();
        let yymmdd =
          date.getFullYear().toString().slice(-2) +
          ("0" + (date.getMonth() + 1)).slice(-2) +
          ("0" + date.getDate()).slice(-2);

        let orderNumber = yymmdd + orderCreated.id.toString(); //orderNumber is date + id

        await this.models.Order.update(
          { orderNumber: orderNumber },
          { where: { id: orderCreated.id } }
        );

        orderCreated = await this.models.Order.findOne({
          where: { id: orderCreated.id },
        });

        // Log the creation of the order - audit trail
        AuditLogger.logInstanceCreate(orderCreated, req.user.id);

        // Send email notification
        try {
          setTimeout(() => {
            sendOrderNotification(this.models, orderCreated).catch(error => {
              console.error('Failed to send order notification:', error);
            });
          }, 0);
        } catch (error) {
          console.error('Failed to initiate order notification:', error);
        }
        
        res.status(200).json(orderCreated);
      })
    );

    // Get an order and its supplies and shipments
    router.get(
      "/:id",
      global.jsonParser,
      errorMiddleware(async (req, res) => {
        let order = await this.models.Order.findOne({
          where: { id: req.params.id },
          attributes: { exclude: ["UserId", "confirmedById"] }, // Exclude UserId and confirmedById
          include: [
            ...this.includes.order,
            {
              model: this.models.Supply,
              attributes: ["id", "quantity"],
              include: [
                {
                  model: this.models.Material,
                  attributes: ["id", "name", "type"],
                },
              ],
            },
            {
              model: this.models.User,
              as: "placedBy",
              attributes: ["firstname", "name", "email"],
            },
            {
              model: this.models.User,
              as: "confirmedBy", // user who confirmed the order
              attributes: ["firstname", "name", "email"],
            },
            {
              model: this.models.Center,
              as: "Center",
              attributes: ["centerNumber"],
              include: [
                {
                  model: this.models.Study,
                  as: "Study",
                  attributes: ["id", "cdlStudyCode", "sponsorStudyCode"],
                },
              ],
            },
            {
              model: this.models.Shipment,
              as: "shipments",
              through: { attributes: [] },
              attributes: [
                "id",
                "status",
                "sendingDate",
                "deliveryDate",
                "confirmedDeliveryDate",
                "packingSlip",
                "carrier",
                "shippedQuantity",
                "comment",
              ],
              include: [
                {
                  model: this.models.User,
                  as: "shippedBy",
                  attributes: ["firstname", "name", "email"],
                },
                {
                  model: this.models.User,
                  as: "receivedBy",
                  attributes: ["firstname", "name", "email"],
                },
              ],
            },
          ],
        });
        res.status(200).json(order);
      })
    );

    // Update an order
       router.put(
      "/:id",
      global.jsonParser,
      errorMiddleware(async (req, res) => {
        // Fetch the current order to get the existing confirmedById
        const order = await this.models.Order.findByPk(req.params.id);
    
        if (!order) {
          return res.status(404).json({ message: "Order not found" });
        }
    
        // Include the existing confirmedById in the update payload if not provided
        const updateData = {
          ...req.body,
          confirmedById: req.body.confirmedById || order.confirmedById,
        };
    
        let updateCount = await this.models.Order.update(updateData, {
          where: { id: req.params.id },
        });
    
        if (updateCount[0] === 1) {
          // Get the updated order
          let orderUpdated = await this.models.Order.findByPk(req.params.id);
          AuditLogger.logInstanceUpdate(orderUpdated, req.user.id);
    
          res.status(200).json(orderUpdated);
        } else {
          res.status(404).json({ message: "Order not found" });
        }
      })
    );

    // Delete an order
    router.delete(
      "/:id",
      global.jsonParser,
      isAdminMiddleware,
      errorMiddleware(async (req, res) => {
        // Find the order to delete
        let orderToDelete = await this.models.Order.findByPk(req.params.id);

        if (!orderToDelete) {
          return res.status(404).json({ message: "Order not found" });
        }

        // Delete associated supplies
        await this.models.Supply.destroy({
          where: { order_id: req.params.id },
        });

        // Log the deletion of the order - audit trail
        AuditLogger.logInstanceDelete(orderToDelete, req.user.id);

        // Delete the order
        let orderDeleted = await this.models.Order.destroy({
          where: { id: req.params.id },
        });

        res.status(200).json(orderDeleted);
      })
    );

    return router;
  }
};
