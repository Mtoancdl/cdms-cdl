const errorMiddleware = require("../lib/ErrorMiddleware.js");
const express = require("express");

module.exports = class RouteUser {
  constructor(models) {
    this.models = models;
    this.includes = {
      protocol: [],
    };
  }

  private() {
    let router = express.Router();

    //create protocol
    router.post(
      "/",
      global.jsonParser,
      errorMiddleware(async (req, res) => {
        let protocolCreated = await this.models.Protocol.create(req.body);
        res.status(200).json(protocolCreated);
      })
    );

    // Get all protocols of a study
    router.get(
        "/:studyId",
        global.jsonParser,
        errorMiddleware(async (req, res) => {
            let listProtocols = await this.models.Protocol.findAll({
                where: {
                    studyId: req.params.studyId,
                },
            });
            res.status(200).json(listProtocols);
        })
    );

    return router;
  }
};
