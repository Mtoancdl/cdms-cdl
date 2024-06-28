const errorMiddleware = require("../lib/ErrorMiddleware.js");
const express = require("express");
const isAdminMiddleware = require("../lib/isAdminMiddleware.js");
const AuditLogger = require("../lib/AuditLogger.js");
const { Op } = require("sequelize");

module.exports = class RouteUser {
  constructor(models) {
    this.models = models;
    this.includes = {
      HttpRequest: [],
    };
  }

  private() {
    let router = express.Router();

    router.get(
      "/logs",
      global.jsonParser,
      isAdminMiddleware,
      errorMiddleware(async (req, res) => {
        try {
          let {
            page = 1,
            pageSize = 100,
            startDate,
            endDate,
            userId,
          } = req.query;
          page = parseInt(page, 10);
          pageSize = parseInt(pageSize, 10);

          const queryOptions = {
            limit: pageSize,
            order: [["datetime", "DESC"]],
            where: {},
          };
          console.log("Query Options:", queryOptions);

          if (startDate)
            queryOptions.where.datetime = { [Op.gte]: new Date(startDate) };
          if (endDate)
            queryOptions.where.datetime = { [Op.lte]: new Date(endDate) };
          if (userId) queryOptions.where.user = userId;

          const logs = await this.models.HttpRequest.findAll(queryOptions);
          res.json(logs);
        } catch (error) {
          console.error("Failed to fetch HTTP request logs:", error);
          res.status(500).send("Internal Server Error");
        }
      })
    );

    return router;
  }
};
