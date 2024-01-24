const errorMiddleware = require("../lib/ErrorMiddleware.js");
const express = require("express");
const Joi = require("joi");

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
      shippingAddress: Joi.string().required(),
      comment: Joi.string().allow(""),
      centerId: Joi.number().integer().required(),
      totalQuantity: Joi.number().integer().min(1),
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
              ],
            },
            {
              model: this.models.Center,
              attributes: ["centerNumber"], // get the 'centerNumber'
              include: [
                {
                  model: this.models.Study,
                  attributes: ["cdlStudyCode"], // get the 'name' of the study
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
                ],
              },
              {
                model: this.models.Center,
                attributes: ["centerNumber"], // get the 'centerNumber'
                include: [
                  {
                    model: this.models.Study,
                    attributes: ["cdlStudyCode", "sponsorStudyCode"], // get the 'name' of the study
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
                  attributes: ["cdlStudyCode", "sponsorStudyCode"], // get the 'name' of the study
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
        res.status(200).json(orderCreated);
      })
    );

    // Get an order and its supplies
    router.get(
      "/:id",
      global.jsonParser,
      errorMiddleware(async (req, res) => {
        let order = await this.models.Order.findOne({
          where: { id: req.params.id },
          include: [
            ...this.includes.order,
            {
              model: this.models.Supply,
              attributes: ["id", "quantity"], // only include id and quantity of supply
              include: [
                {
                  model: this.models.Material,
                  attributes: ["id", "name", "type"], // only include name and type of material
                },
              ],
            },
            {
              model: this.models.User,
              as: "placedBy", // user who placed the order
              attributes: ["firstname", "name", "email"],
            },
            {
              model: this.models.User,
              as: "confirmedBy", // user who confirmed the order
              attributes: ["firstname", "name", "email"],
            },
            {
              model: this.models.Center,
              as: "Center", // center associated with the order
              attributes: ["centerNumber"], // only include centerNumber of center
              include: [
                {
                  model: this.models.Study,
                  as: "Study", // study associated with the center
                  attributes: ["cdlStudyCode", "sponsorStudyCode"], // only include cdlStudyCode and sponsorStudyCode of study
                },
              ],
            },
            {
              model: this.models.Shipment, // include shipment details
              as: "shipments",
              through: { attributes: [] }, // exclude all attributes from OrderShipments join table
              // TODO : include receivedById once it is implemented in the model and the db
              // attributes: ['id', 'status', 'sendingDate', 'deliveryDate', 'confirmedDeliveryDate', 'packingSlip', 'carrier', 'shippedQuantity', 'shippedById', 'receivedById', 'comment'],
              attributes: [
                "id",
                "status",
                "sendingDate",
                "deliveryDate",
                "confirmedDeliveryDate",
                "packingSlip",
                "carrier",
                "shippedQuantity",
                "shippedById",
                "comment",
              ],
              include: [
                {
                  model: this.models.User,
                  as: 'shippedBy', // use the alias you've defined
                  attributes: ["firstname", "name", "email"], // only include firstname, name, and email of user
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
        let updateCount = await this.models.Order.update(req.body, {
          where: { id: req.params.id },
        });

        if (updateCount[0] === 1) {
          let orderUpdated = await this.models.Order.findOne({
            where: { id: req.params.id },
          });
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
      errorMiddleware(async (req, res) => {
        let orderDeleted = await this.models.Order.destroy({
          where: { id: req.params.id },
        });
        res.status(200).json(orderDeleted);
      })
    );

    return router;
  }
};
