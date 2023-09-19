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

    router.get(
      "/",
      global.jsonParser,
      errorMiddleware(async (req, res) => {
        let listOrders = await this.models.Order.findAll({
          include: this.includes.order,
          order: [["id", "DESC"]],
        });
        res.status(200).json(listOrders);
      })
    );

    router.post(
      "/",
      global.jsonParser,
      errorMiddleware(async (req, res) => {
        let orderCreated = await this.models.Order.create({
          name: req.body.name,
        });
        res.status(200).json(orderCreated);
      })
    );

    return router;
  }
};
