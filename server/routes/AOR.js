const AuditLogger = require("../lib/AuditLogger.js");
const errorMiddleware = require("../lib/ErrorMiddleware.js");
const express = require("express");

module.exports = class RouteUser {
  constructor(models) {
    this.models = models;
    this.includes = {
      aor: [],
    };
  }

  private() {
    let router = express.Router();

    //create aor
    router.post(
      "/",
      global.jsonParser,
      errorMiddleware(async (req, res) => {
        console.log(req.body);
        let aorCreated = await this.models.AOR.create(req.body);

        AuditLogger.logInstanceCreate(aorCreated, req.user.id); // audit trail
        res.status(200).json(aorCreated);
      })
    );

    //get all aor of a shipment
    router.get(
      "/shipment/:shipmentId",
      errorMiddleware(async (req, res) => {
        let aor = await this.models.AOR.findAll({
          where: { shipmentId: req.params.shipmentId },
          include: this.includes.aor,
        });
        res.status(200).json(aor);
      })
    );

    //update aor
    router.put(
      "/:id",
      global.jsonParser,
      errorMiddleware(async (req, res) => {
        let aor = await this.models.AOR.findByPk(req.params.id);
        if (!aor) {
          return res.status(404).json({ message: "AOR not found" });
        }
        await aor.update(req.body);
        AuditLogger.logInstanceUpdate(aor, req.user.id); 
        res.status(200).json(aor);
      })
    );

    return router;
  }
};
