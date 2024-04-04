const errorMiddleware = require("../lib/ErrorMiddleware.js");
const express = require("express");
const crypto = require("crypto");
const isAdminMiddleware = require("../lib/isAdminMiddleware.js");
const { Sequelize } = require('sequelize');
const AuditLogger = require("../lib/AuditLogger.js");

module.exports = class RouteUser {
  constructor(models) {
    this.models = models;
    this.includes = {
      user: [],
    };
  }

  private() {
    let router = express.Router();

    router.get(
      "/",
      global.jsonParser,
      errorMiddleware(async (req, res) => {
        let listUsers = await this.models.User.findAll({
          include: this.includes.user,
          order: [["id", "DESC"]],
        });
        res.status(200).json(listUsers);
      })
    );

    // Get all users without their password
    router.get(
      "/users",
      global.jsonParser,
      errorMiddleware(async (req, res) => {
        let users = await this.models.User.findAll({
          attributes: { exclude: ["password"] },
        });
        res.status(200).json(users);
      })
    );

    // Get all center users and monitors
    router.get(
      "/center/:centerId",
      global.jsonParser,
      isAdminMiddleware,
      errorMiddleware(async (req, res) => {
        let employees = await this.models.User.findAll({
          where: {
            centerId: req.params.centerId,
            organization: "Center",
          },
          include: this.includes.user,
        });

        let monitors = await this.models.User.findAll({
          include: [
            ...this.includes.user,
            {
              model: this.models.Center,
              as: 'centerMonitors',
              through: this.models.MonitorCenter,
            },
          ],
          where: {
            role: "monitor",
            [Sequelize.Op.and]: [
              Sequelize.where(
                Sequelize.col('centerMonitors.MonitorCenter.center_id'),
                req.params.centerId
              )
            ]
          },
        });

        res.status(200).json({ employees, monitors });
      })
    );

    router.post(
      "/",
      global.jsonParser,
      isAdminMiddleware,
      errorMiddleware(async (req, res) => {
        try {
          let hash = crypto.createHash("sha512");
          let data = hash.update(req.body.password, "utf-8");
          let gen_hash = data.digest("hex");

          let newUser = await this.models.User.create({
            ...req.body,
            password: gen_hash,
          });

          // If user is monitor, associate with centers
          if (
            req.body.role === "monitor" &&
            Array.isArray(req.body.checkedCenters)
          ) {
            const centers = await this.models.Center.findAll({
              where: {
                id: req.body.checkedCenters
              }
            });
            await newUser.setCenterMonitors(centers);
          }

          // If organization is Sponsor or CDL, associate with studies
          if (
            (req.body.organization === "Sponsor" || req.body.organization === "CDL") &&
            Array.isArray(req.body.checkedStudies)
          ) {
            const studies = await this.models.Study.findAll({
              where: {
                id: req.body.checkedStudies
              }
            });
            if (req.body.organization === "Sponsor") {
              await newUser.setSponsorStudies(studies); 
            } else {
              await newUser.setEmployeeStudies(studies);
            }
          }

          res.status(201).json(newUser);
        } catch (error) {
          console.error(error);
          res.status(500).json({ message: 'An error occurred while processing the request.' });
        }
      })
    );

    // Update user password
    router.put(
      "/:id",
      global.jsonParser,
      errorMiddleware(async (req, res) => {
        let hash = crypto.createHash("sha512");
        let data = hash.update(req.body.password, "utf-8");
        let gen_hash = data.digest("hex");

        await this.models.User.update(
          { password: gen_hash },
          { where: { id: req.params.id } }
        );

        let updatedUser = await this.models.User.findOne({
          where: { id: req.params.id },
        });

        if (updatedUser) {
          res.status(200).json(updatedUser);
        } else {
          res.status(404).json({ message: "User not found" });
        }
      })
    );

    router.delete(
      "/delete/:id",
      global.jsonParser,
      isAdminMiddleware,
      errorMiddleware(async (req, res) => {
        let userInstance = await this.models.User.findOne({
          where: {
            id: req.params.id,
          },
          include: this.includes.user,
        });
        let removed = await userInstance.destroy();
        res.status(200).json(removed);
      })
    );

    // Get user by id
    router.get(
      "/:id",
      global.jsonParser,
      isAdminMiddleware,
      errorMiddleware(async (req, res) => {
        let userInstance = await this.models.User.findOne({
          where: {
            id: req.params.id,
          },
          include: this.includes.user,
        });
        res.status(200).json(userInstance);
      })
    );

    return router;
  }
};
