const errorMiddleware = require("../lib/ErrorMiddleware.js");
const express = require("express");
const isAdminMiddleware = require("../lib/isAdminMiddleware.js");
const AuditLogger = require("../lib/AuditLogger.js");

module.exports = class RouteUser {
  constructor(models) {
    this.models = models;
    this.includes = {
      center: [],
    };
  }

  private() {
    let router = express.Router();

    // Get all centers by study
    router.get(
      "/study/:studyId",
      global.jsonParser,
      errorMiddleware(async (req, res, next) => {
        try {
          let studyId = req.params.studyId;
          let centers = await this.models.Center.findAll({
            where: { studyId: studyId },
            include: [
              {
                model: this.models.Protocol,
                as: "Protocols",
                through: { attributes: [] }, 
              },
            ],
            order: [["id", "DESC"]],
          });
          res.status(200).json(centers);
        } catch (error) {
          console.log(error);
          next(error);
        }
      })
    );

    // Get all centers
    router.get(
      "/",
      global.jsonParser,
      errorMiddleware(async (req, res, next) => {
        try {
          let listCenters = await this.models.Center.findAll({
            include: this.includes.center,
            order: [["id", "DESC"]],
          });
          res.status(200).json(listCenters);
        } catch (error) {
          console.log(error);
          next(error);
        }
      })
    );

    // Get all centers of a monitor
    router.get(
      "/monitor/:id",
      global.jsonParser,
      errorMiddleware(async (req, res, next) => {
        try {
          let monitorId = req.params.id;
          let monitor = await this.models.User.findByPk(monitorId);
          if (!monitor) {
            return res.status(404).json({ message: "Monitor not found" });
          }
          let centers = await monitor.getCenterMonitors({
            include: this.includes.center,
          });
          res.status(200).json(centers);
        } catch (error) {
          console.log(error);
          next(error);
        }
      })
    );

    // Create a center
    router.post(
      "/",
      global.jsonParser,
      isAdminMiddleware,
      errorMiddleware(async (req, res) => {
        const allowedFields = [
          "centerNumber",
          "city",
          "country",
          "status",
          "contactName",
          "contactEmail",
          "contactPhone",
          "studyId",
          "protocolId",
        ];
        const filteredBody = Object.keys(req.body)
          .filter((key) => allowedFields.includes(key))
          .reduce((obj, key) => {
            obj[key] = req.body[key];
            return obj;
          }, {});

        let centerCreated = await this.models.Center.create(filteredBody);

        const protocolId = req.body.protocolId; // Get the protocolId from the request body
        const Protocol = this.models.Protocol; // Get the Protocol model
        const protocol = await Protocol.findByPk(protocolId);
        await centerCreated.addProtocol(protocol); // Add the protocol to the center

        AuditLogger.logInstanceCreate(centerCreated, req.user.id);

        res.status(200).json(centerCreated);
      })
    );

    // Get a center, its employees and protocols
    router.get(
      "/:id",
      global.jsonParser,
      errorMiddleware(async (req, res) => {
        let center = await this.models.Center.findOne({
          where: { id: req.params.id },
          include: [
            {
              model: this.models.User,
              as: "employees",
            },
            {
              model: this.models.Protocol,
              through: "center_protocols",
            },
          ],
        });
        res.status(200).json(center);
      })
    );

    // get center data for center user
    router.get(
      "/:id/data",
      global.jsonParser,
      errorMiddleware(async (req, res) => {
        let center = await this.models.Center.findOne({
          where: { id: req.params.id },
          include: [
            {
              model: this.models.Study,
              as: "Study",
              attributes: ["sponsorStudyCode"], // get the sponsorStudyCode from the studies table
            },
          ],
        });
        if (center) {
          res.status(200).json(center);
        } else {
          res.status(404).json({ message: "Center not found" });
        }
      })
    );

    // Edit a center
    router.put(
      "/:id",
      global.jsonParser,
      isAdminMiddleware,
      errorMiddleware(async (req, res) => {
        await this.models.Center.update(
          {
            centerNumber: req.body.centerNumber,
            status: req.body.status,
            hospital: req.body.hospital,
            ward: req.body.ward,
            building: req.body.building,
            street: req.body.street,
            floor: req.body.floor,
            zipcode: req.body.zipcode,
            city: req.body.city,
            country: req.body.country,
            contactName: req.body.contactName,
            contactPhone: req.body.contactPhone,
            contactEmail: req.body.contactEmail,
            studyId: req.body.studyId,
            officePhone: req.body.officePhone,
            sampleWard: req.body.sampleWard,
            sampleBuilding: req.body.sampleBuilding,
            sampleStreet: req.body.sampleStreet,
            sampleFloor: req.body.sampleFloor,
            sampleHospital: req.body.sampleHospital,
          },
          { where: { id: req.params.id } }
        );

        // Get the updated center and log the update - audit trail
        let centerUpdated = await this.models.Center.findByPk(req.params.id);
        AuditLogger.logInstanceUpdate(centerUpdated, req.user.id);

        res.status(200).json(centerUpdated);
      })
    );

    // Delete a center
    router.delete(
      "/:id",
      global.jsonParser,
      isAdminMiddleware,
      errorMiddleware(async (req, res) => {
        let centerToDelete = await this.models.Center.findByPk(req.params.id, {
          include: [{ model: this.models.Study }], 
        });

        if (!centerToDelete) {
          return res.status(404).json({ message: "Center not found" });
        }

        // audit trail
        AuditLogger.logInstanceDelete(centerToDelete, req.user.id);

        // Delete associated studies
        await Promise.all(
          centerToDelete.Studies.map((study) => study.destroy())
        );

        let centerDeleted = await this.models.Center.destroy({
          where: { id: req.params.id },
        });

        res.status(200).json(centerDeleted);
      })
    );

    return router;
  }
};
