const errorMiddleware = require("../lib/ErrorMiddleware.js");
const express = require("express");

module.exports = class RouteUser {
  constructor(models) {
    this.models = models;
    this.includes = {
      order: [],
    };
  }

  private() {
    let router = express.Router();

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
                    attributes: ["cdlStudyCode"], // get the 'name' of the study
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
        try {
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
                    attributes: ["cdlStudyCode"], // get the 'name' of the study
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
        } catch (error) {
          console.log(error);
          next(error);
        }
      })
    );

    // Create a order
    router.post(
      "/",
      global.jsonParser,
      errorMiddleware(async (req, res) => {
        let orderCreated = await this.models.Order.create({
          status: req.body.status,
          orderDate: req.body.orderDate,
          sendingDate: req.body.sendingDate,
          comment: req.body.comment,
          centerId: req.body.centerId,
        });
        res.status(200).json(orderCreated);
      })
    );

    // Get an order
    router.get(
      "/:id",
      global.jsonParser,
      errorMiddleware(async (req, res) => {
        let order = await this.models.Order.findOne({
          where: { id: req.params.id },
          include: this.includes.order,
        });
        res.status(200).json(order);
      })
    );

    // Update an order
    router.put(
      "/:id",
      global.jsonParser,
      errorMiddleware(async (req, res) => {
        let orderUpdated = await this.models.Order.update(
          {
            status: req.body.status,
            orderDate: req.body.orderDate,
            sendingDate: req.body.sendingDate,
            comment: req.body.comment,
            centerId: req.body.centerId,
          },
          { where: { id: req.params.id } }
        );
        res.status(200).json(orderUpdated);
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
