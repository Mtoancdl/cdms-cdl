const errorMiddleware = require("../lib/ErrorMiddleware.js");
const express = require("express");
const isAdminMiddleware = require("../lib/isAdminMiddleware.js");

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
      isAdminMiddleware,
      errorMiddleware(async (req, res) => {
        let protocolCreated = await this.models.Protocol.create(req.body);
        res.status(200).json(protocolCreated);
      })
    );

    // Add center to a protocol
    router.post(
      "/:protocolId/centers/:centerId",
      global.jsonParser,
      isAdminMiddleware,
      errorMiddleware(async (req, res) => {
        const { protocolId, centerId } = req.params;
        const protocol = await this.models.Protocol.findByPk(protocolId);
        const center = await this.models.Center.findByPk(centerId);

        if (!protocol || !center) {
          return res.status(404).json({ error: "Protocol or Center not found" });
        }

        // Check if the protocol and center are already linked
        const existingLink = await protocol.hasCenter(center);
        if (!existingLink) {
          await protocol.addCenter(center);
        }

        res.status(200).json({ message: "Center added to Protocol successfully" });
      })
    );

    // Add a material to a protocol
    router.post(
      "/:protocolId/materials/:materialId",
      global.jsonParser,
      isAdminMiddleware,
      errorMiddleware(async (req, res) => {
        const { protocolId, materialId } = req.params;
        const protocol = await this.models.Protocol.findByPk(protocolId);
        const material = await this.models.Material.findByPk(materialId);

        if (!protocol || !material) {
          return res.status(404).json({ error: "Protocol or Material not found" });
        }

        // Check if the protocol and material are already linked
        const existingLink = await protocol.hasMaterial(material);
        if (!existingLink) {
          await protocol.addMaterial(material);
        }

        res.status(200).json({ message: "Material added to Protocol successfully" });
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

    // Get all centers for a protocol
    router.get(
      "/:id/centers",
      global.jsonParser,
      errorMiddleware(async (req, res) => {
        const protocol = await this.models.Protocol.findByPk(req.params.id, {
          include: this.includes.protocol,
        });
        if (!protocol) {
          return res.status(404).json({ error: "Protocol not found" });
        }
        const centers = await protocol.getCenters();
        res.status(200).json(centers);
      })
    );

    // Remove center from protocol
    router.delete(
      "/:protocolId/centers/:centerId",
      global.jsonParser,
      isAdminMiddleware,
      errorMiddleware(async (req, res) => {
        const { protocolId, centerId } = req.params;
        const protocol = await this.models.Protocol.findByPk(protocolId);
        const center = await this.models.Center.findByPk(centerId);

        if (!protocol || !center) {
          return res.status(404).json({ error: "Protocol or Center not found" });
        }

        // Check if the protocol and center are linked
        const existingLink = await protocol.hasCenter(center);
        if (existingLink) {
          await protocol.removeCenter(center);
        }

        res.status(200).json({ message: "Center removed from Protocol successfully" });
      })
    );

    // Delete protocol
    router.delete(
      "/:id",
      global.jsonParser,
      isAdminMiddleware,
      errorMiddleware(async (req, res) => {
        let protocolDeleted = await this.models.Protocol.destroy({
          where: {
            id: req.params.id,
          },
        });
        res.status(200).json(protocolDeleted);
      })
    );

    // Update protocol start date
    router.put(
      "/:id",
      global.jsonParser,
      isAdminMiddleware,
      errorMiddleware(async (req, res) => {
        const { id } = req.params;
        const { startDate } = req.body;

        const protocol = await this.models.Protocol.findByPk(id);
        if (!protocol) {
          return res.status(404).json({ error: "Protocol not found" });
        }

        await protocol.update({ startDate });
        res.status(200).json({ message: "Protocol updated successfully" });
      })
    );

    // Get all protocols for a center
    router.get(
      "/center/:centerId",
      global.jsonParser,
      errorMiddleware(async (req, res) => {
        const center = await this.models.Center.findByPk(req.params.centerId);
        if (!center) {
          return res.status(404).json({ error: "Center not found" });
        }

        const protocols = await center.getProtocols();
        res.status(200).json(protocols);
      })
    );

    // Get all protocols for a material
    router.get(
      "/material/:materialId",
      global.jsonParser,
      errorMiddleware(async (req, res) => {
        const material = await this.models.Material.findByPk(req.params.materialId);
        if (!material) {
          return res.status(404).json({ error: "Material not found" });
        }

        const protocols = await material.getProtocols();
        res.status(200).json(protocols);
      })
    );


    return router;
  }
};
