const errorMiddleware = require("../lib/ErrorMiddleware.js");
const express = require("express");
const crypto = require("crypto");
const isAdminMiddleware = require("../lib/isAdminMiddleware.js");
const { sendWelcomeEmail } = require("../services/emailService");
const { Sequelize } = require("sequelize");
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

    // Get all users without their password, their associated centers and studies
    router.get(
      "/users",
      global.jsonParser,
      errorMiddleware(async (req, res) => {
        let users = await this.models.User.findAll({
          attributes: { exclude: ["password"] },
          include: [
            {
              model: this.models.Center,
              as: "centerMonitors",
              through: { attributes: [] }, // exclude the join table attributes
            },
            {
              model: this.models.Study,
              as: "sponsorStudies",
              through: { attributes: [] }, // exclude the join table attributes
            },
            {
              model: this.models.Study,
              as: "employeeStudies",
              through: { attributes: [] }, // exclude the join table attributes
            },
          ],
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
              as: "centerMonitors",
              through: this.models.MonitorCenter,
            },
          ],
          where: {
            role: "monitor",
            [Sequelize.Op.and]: [
              Sequelize.where(
                Sequelize.col("centerMonitors.MonitorCenter.center_id"),
                req.params.centerId
              ),
            ],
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
                id: req.body.checkedCenters,
              },
            });
            await newUser.setCenterMonitors(centers);
          }
    
          // If organization is Sponsor or CDL, associate with studies
          if (
            (req.body.organization === "Sponsor" ||
              req.body.organization === "CDL") &&
            Array.isArray(req.body.checkedStudies)
          ) {
            const studies = await this.models.Study.findAll({
              where: {
                id: req.body.checkedStudies,
              },
            });
            if (req.body.organization === "Sponsor") {
              await newUser.setSponsorStudies(studies);
            } else {
              await newUser.setEmployeeStudies(studies);
            }
          }
    
          // Send welcome email with the password
          await sendWelcomeEmail(newUser, req.body.password);
    
          AuditLogger.logInstanceCreate(newUser, req.user.id);
    
          res.status(201).json(newUser);
        } catch (error) {
          console.error(error);
          res.status(500).json({
            message: "An error occurred while processing the request.",
          });
        }
      })
    );

    // Update user password
    router.put(
      "/:id",
      global.jsonParser,
      errorMiddleware(async (req, res) => {
        const userIdFromToken = req.user.id;

        if (Number(req.params.id) !== Number(userIdFromToken)) {
          return res.status(403).json({ message: "Unauthorized" });
        }

        // Fetch user from db
        let user = await this.models.User.findOne({
          where: { id: req.params.id },
        });

        if (!user) {
          return res.status(404).json({ message: "User not found" });
        }

        // Update the password
        let hash = crypto.createHash("sha512");
        let data = hash.update(req.body.newPassword, "utf-8");
        let newPasswordHash = data.digest("hex");

        await this.models.User.update(
          { password: newPasswordHash },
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

    // update user contact details
    router.put(
      "/:id/contact",
      global.jsonParser,
      isAdminMiddleware,
      errorMiddleware(async (req, res) => {
        // Fetch the user instance from the database
        let userInstance = await this.models.User.findOne({
          where: {
            id: req.params.id,
          },
        });

        if (!userInstance) {
          return res.status(404).json({ message: "User not found" });
        }

        // Prepare the fields to update
        const updateFields = {};
        if (req.body.firstname) {
          updateFields.firstname = req.body.firstname;
        }
        if (req.body.name) {
          updateFields.name = req.body.name;
        }
        if (req.body.email) {
          updateFields.email = req.body.email;
        }
        if (req.body.phoneNumber) {
          updateFields.phoneNumber = req.body.phoneNumber;
        }

        // Update the user instance with the provided fields
        await userInstance.update(updateFields);

        // Fetch the updated user instance
        let updatedUser = await this.models.User.findOne({
          where: { id: req.params.id },
        });

        res.status(200).json(updatedUser);
      })
    );

    // update user center monitors or sponsor studies or employee studies
    router.put(
      "/update/:id",
      global.jsonParser,
      isAdminMiddleware,
      errorMiddleware(async (req, res) => {
        let userInstance = await this.models.User.findOne({
          where: {
            id: req.params.id,
          },
          include: this.includes.user,
        });

        if (userInstance.role === "monitor") {
          await userInstance.setCenterMonitors(req.body.centerMonitors);
        } else if (
          userInstance.role === "manager" &&
          userInstance.organization === "Sponsor"
        ) {
          await userInstance.setSponsorStudies(req.body.sponsorStudies);
        } else if (
          userInstance.organization === "CDL" &&
          userInstance.role === "employee"
        ) {
          await userInstance.setEmployeeStudies(req.body.employeeStudies);
        }

        res.status(200).json(userInstance);
      })
    );

    // desactivate user
    router.put(
      "/:id/status",
      global.jsonParser,
      isAdminMiddleware,
      errorMiddleware(async (req, res) => {
        // Fetch the user instance from the database
        let userInstance = await this.models.User.findOne({
          where: {
            id: req.params.id,
          },
        });

        if (!userInstance) {
          return res.status(404).json({ message: "User not found" });
        }

        // Validate the status field
        const { status } = req.body;
        if (!["active", "inactive"].includes(status)) {
          return res.status(400).json({ message: "Invalid status" });
        }

        // Update the user instance with the new status
        await userInstance.update({ status });

        // Fetch the updated user instance
        let updatedUser = await this.models.User.findOne({
          where: { id: req.params.id },
        });
        AuditLogger.logInstanceUpdate(updatedUser, req.user.id);

        res
          .status(200)
          .json({
            message: "User status updated successfully",
            user: updatedUser,
          });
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
