const errorMiddleware = require("../lib/ErrorMiddleware.js");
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

    router.post(
      "/",
      global.jsonParser,
      errorMiddleware(async (req, res) => {
        let sponsorCreated = await this.models.Sponsor.create({
          name: req.body.name,
          address: req.body.address,
          city: req.body.city,
          country: req.body.country
        });
        res.status(200).json(sponsorCreated);
      })
    );
    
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

    router.put(
      "/:id",
      global.jsonParser,
      errorMiddleware(async (req, res) => {
        let sponsorUpdated = await this.models.Sponsor.update(
          {
            name: req.body.name,
            address: req.body.address,
            city: req.body.city,
            country: req.body.country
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

    router.delete(
      "/:id",
      global.jsonParser,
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
