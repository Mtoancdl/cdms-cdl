const errorMiddleware = require("../lib/ErrorMiddleware.js");
const express = require("express");
const isAdminMiddleware = require("../lib/isAdminMiddleware.js");
const { Op } = require("sequelize");

module.exports = class RouteUser {
  constructor(models, sequelize) {
    this.models = models;
    this.sequelize = sequelize;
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

     const fetchAuditLogs = (tableName) => {
      return errorMiddleware(async (req, res) => {
        try {
          let { startDate, endDate, userId } = req.query;
    
          const replacements = {
            startDate: startDate ? new Date(startDate) : null,
            endDate: endDate ? new Date(endDate) : null,
            userId: userId || null,
          };
    
          let query = `
            SELECT * FROM ${tableName}
            WHERE 1=1
          `;
    
          if (startDate) query += ` AND datetime >= :startDate`;
          if (endDate) query += ` AND datetime <= :endDate`;
          if (userId) query += ` AND user_id = :userId`;
    
          query += ` ORDER BY datetime DESC`;
    
          const results = await this.sequelize.query(query, {
            replacements,
            type: this.sequelize.QueryTypes.SELECT,
          });

          if (tableName === 'users_audit') {
            results.forEach((result) => {
              if (result.content) {
                const content = JSON.parse(result.content);
                delete content.password;
                result.content = JSON.stringify(content);
              }
            });
          }
    
          res.json(results);
        } catch (error) {
          console.error(`Failed to fetch ${tableName} logs:`, error);
          res.status(500).send("Internal Server Error");
        }
      });
    };

    router.get(
      "/studies-audit",
      global.jsonParser,
      isAdminMiddleware,
      fetchAuditLogs("studies_audit")
    );
    router.get(
      "/centers-audit",
      global.jsonParser,
      isAdminMiddleware,
      fetchAuditLogs("centers_audit")
    );
    router.get(
      "/aors-audit",
      global.jsonParser,
      isAdminMiddleware,
      fetchAuditLogs("aors_audit")
    );
    router.get(
      "/materials-audit",
      global.jsonParser,
      isAdminMiddleware,
      fetchAuditLogs("materials_audit")
    );
    router.get(
      "/orders-audit",
      global.jsonParser,
      isAdminMiddleware,
      fetchAuditLogs("orders_audit")
    );
    router.get(
      "/productions-audit",
      global.jsonParser,
      isAdminMiddleware,
      fetchAuditLogs("productions_audit")
    );
    router.get(
      "/shipments-audit",
      global.jsonParser,
      isAdminMiddleware,
      fetchAuditLogs("shipments_audit")
    );
    router.get(
      "/sponsors-audit",
      global.jsonParser,
      isAdminMiddleware,
      fetchAuditLogs("sponsors_audit")
    );
    router.get(
      "/supplies-audit",
      global.jsonParser,
      isAdminMiddleware,
      fetchAuditLogs("supplies_audit")
    );
    router.get(
      "/users-audit",
      global.jsonParser,
      isAdminMiddleware,
      fetchAuditLogs("users_audit")
    );

    return router;
  }
};
