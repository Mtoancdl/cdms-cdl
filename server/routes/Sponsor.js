const errorMiddleware = require("../lib/ErrorMiddleware.js");
const isAdminMiddleware = require("../lib/isAdminMiddleware"); 
const express = require("express");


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
        let sponsorUpdated = await this.models.Sponsor.update(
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
        res.status(200).json(sponsorUpdated);
      })
    );

    // Delete a sponsor
    router.delete(
      "/:id",
      global.jsonParser,
      isAdminMiddleware,
      errorMiddleware(async (req, res) => {
        let sponsorDeleted = await this.models.Sponsor.destroy({
          where: {
            id: req.params.id,
          },
        });
        res.status(200).json(sponsorDeleted);
      })
    );

    return router;
  }
};
