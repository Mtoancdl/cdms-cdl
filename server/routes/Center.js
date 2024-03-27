const errorMiddleware = require("../lib/ErrorMiddleware.js");
const express = require("express");
const isAdminMiddleware = require("../lib/isAdminMiddleware.js");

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
                as: 'Protocols', 
                through: { attributes: [] } // omit the join table attributes
              }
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

    // Create a center
    router.post(
      "/",
      global.jsonParser,
      isAdminMiddleware,
      errorMiddleware(async (req, res) => {
        const allowedFields = ['centerNumber', 'city', 'country', 'status', 'contactName', 'contactEmail', 'contactPhone', 'studyId', 'protocolId'];
        const filteredBody = Object.keys(req.body)
          .filter(key => allowedFields.includes(key))
          .reduce((obj, key) => {
            obj[key] = req.body[key];
            return obj;
          }, {});

        let centerCreated = await this.models.Center.create(filteredBody);

        // Get the protocolId from the request body
        const protocolId = req.body.protocolId;

        // Get the Protocol model
        const Protocol = this.models.Protocol;

        // Find the protocol by its ID
        const protocol = await Protocol.findByPk(protocolId);

        // Associate the center with the protocol
        await centerCreated.addProtocol(protocol);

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
              through: 'center_protocols',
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
          res.status(404).json({ message: 'Center not found' });
        }
      })
    );

    // Edit a center
    router.put(
      "/:id",
      global.jsonParser,
      isAdminMiddleware,
      errorMiddleware(async (req, res) => {
        let centerUpdated = await this.models.Center.update(
          {
            centerNumber: req.body.centerNumber,
            status: req.body.status,
            address: req.body.address,
            city: req.body.city,
            country: req.body.country,
            contactName: req.body.contactName,
            contactPhone: req.body.contactPhone,
            contactEmail: req.body.contactEmail,
            contactAddress: req.body.contactAddress,
            studyId: req.body.studyId,
            officePhone: req.body.officePhone,
          },
          { where: { id: req.params.id } }
        );
        res.status(200).json(centerUpdated);
      })
    );

    // Delete a center
    router.delete(
      "/:id",
      global.jsonParser,
      isAdminMiddleware,
      errorMiddleware(async (req, res) => {
        let centerDeleted = await this.models.Center.destroy({
          where: { id: req.params.id },
        });
        res.status(200).json(centerDeleted);
      })
    );

    return router;
  }
};
