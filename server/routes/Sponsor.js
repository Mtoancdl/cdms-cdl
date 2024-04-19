const errorMiddleware = require("../lib/ErrorMiddleware.js");
const isAdminMiddleware = require("../lib/isAdminMiddleware");
const express = require("express");
const AuditLogger = require("../lib/AuditLogger.js");

module.exports = class RouteUser {
  constructor(models) {
    this.models = models;
    this.includes = {
      sponsor: [],
    };
  }

  private() {
    let router = express.Router();

    // Get all sponsors
    router.get(
      "/",
      global.jsonParser,
      errorMiddleware(async (req, res) => {
        let listSponsors = await this.models.Sponsor.findAll({
          include: this.includes.sponsor,
          order: [["id", "DESC"]],
        });
        res.status(200).json(listSponsors);
      })
    );

    // Create a sponsor
    router.post(
      "/",
      global.jsonParser,
      isAdminMiddleware,
      errorMiddleware(async (req, res) => {
        let sponsorCreated = await this.models.Sponsor.create({
          name: req.body.name,
          address: req.body.address,
          city: req.body.city,
          country: req.body.country,
        });

        AuditLogger.logInstanceCreate(sponsorCreated, req.user.id);

        res.status(200).json(sponsorCreated);
      })
    );

    // Get a sponsor
    router.get(
      "/:id",
      global.jsonParser,
      errorMiddleware(async (req, res) => {
        let sponsor = await this.models.Sponsor.findOne({
          where: {
            id: req.params.id,
          },
        });
        res.status(200).json(sponsor);
      })
    );

    // Get all studies of a sponsor
    router.get(
      "/:id/studies",
      errorMiddleware(async (req, res) => {
        let sponsorStudies = await this.models.Study.findAll({
          where: {
            sponsorId: req.params.id,
          },
        });
        res.status(200).json(sponsorStudies);
      })
    );

    // Update a sponsor
    router.put(
      "/:id",
      global.jsonParser,
      isAdminMiddleware,
      errorMiddleware(async (req, res) => {
        await this.models.Sponsor.update(
          {
            name: req.body.name,
            address: req.body.address,
            city: req.body.city,
            country: req.body.country,
          },
          {
            where: {
              id: req.params.id,
            },
          }
        );

        let sponsorUpdated = await this.models.Sponsor.findByPk(req.params.id);

        AuditLogger.logInstanceUpdate(sponsorUpdated, req.user.id);

        res.status(200).json(sponsorUpdated);
      })
    );

    // Delete a sponsor
    router.delete(
      "/:id",
      global.jsonParser,
      isAdminMiddleware,
      errorMiddleware(async (req, res) => {
        let sponsorToDelete = await this.models.Sponsor.findByPk(req.params.id);

        if (!sponsorToDelete) {
          return res.status(404).json({ message: "Sponsor not found" });
        }

        // Log the deletion of the sponsor - audit trail
        AuditLogger.logInstanceDelete(sponsorToDelete, req.user.id);

        // Delete the sponsor
        let sponsorDeleted = await this.models.Sponsor.destroy({
          where: { id: req.params.id },
        });

        res.status(200).json(sponsorDeleted);
      })
    );

    return router;
  }
};
