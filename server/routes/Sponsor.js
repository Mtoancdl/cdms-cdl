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
        console.log(this.models.Sponsor); 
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

    return router;
  }
};
