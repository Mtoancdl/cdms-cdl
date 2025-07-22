const errorMiddleware = require("../lib/ErrorMiddleware.js");
const express = require("express");
const Sequelize = require("sequelize");
const { Op } = require("sequelize");
const isAdminMiddleware = require("../lib/isAdminMiddleware.js");
const AuditLogger = require("../lib/AuditLogger.js");

module.exports = class RouteUser {
  constructor(models) {
    this.models = models;
    this.includes = {
      production: [],
    };
  }

  private() {
    let router = express.Router();

    // get all productions for a study
    router.get(
      "/study/:id",
      global.jsonParser,
      errorMiddleware(async (req, res) => {
        let listProductions = await this.models.Production.findAll({
          include: [
            {
              model: this.models.Material,
              where: {
                studyId: req.params.id,
              },
              attributes: ["name"], // get the 'name' of material
            },
            {
              model: this.models.Center,
              attributes: ["centerNumber"], // get the 'centerNumber'
            },
            {
              model: this.models.Shipment,
              attributes: ["packingSlip"], // get the 'packingSlip'
            },
            {
              model: this.models.Protocol,
              attributes: ["id", "reference"], // get the 'id' and 'reference' of protocol
              through: { attributes: [] },
            },
            ...this.includes.production,
          ],
          order: [["id", "ASC"]],
        });
        res.status(200).json(listProductions);
      })
    );

    // get productions for a center
    router.get(
      "/center/:id",
      global.jsonParser,
      errorMiddleware(async (req, res) => {
        let listProductions = await this.models.Production.findAll({
          where: {
            centerId: req.params.id,
            status: {
              [Sequelize.Op.in]: [
                "at center",
                "attributed to patient",
                "destroyed",
              ],
            },
          },
          include: [
            {
              model: this.models.Material,
              attributes: ["name"],
            },
            {
              model: this.models.Center,
              attributes: ["centerNumber"],
            },
            {
              model: this.models.Shipment,
              attributes: ["packingSlip"],
            },
          ],
          order: [
            [
              Sequelize.literal(
                `FIELD(Production.status, 'at center', 'attributed to patient', 'destroyed')`
              ),
            ],
            ["id", "DESC"],
          ],
        });
        res.status(200).json(listProductions);
      })
    );

    // get expired and expiring productions for a center
    router.get(
      "/center/:id/expiring",
      global.jsonParser,
      errorMiddleware(async (req, res) => {
        let today = new Date();
        let inOneMonth = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000); // 30 days

        let listProductions = await this.models.Production.findAll({
          where: {
            centerId: req.params.id,
            status: "at center",
            expirationDate: {
              [Sequelize.Op.lte]: inOneMonth, // all that expired or will expire in less than 30 days
            },
          },
          include: [
            {
              model: this.models.Material,
              attributes: ["name"],
            },
            {
              model: this.models.Center,
              attributes: ["centerNumber"],
            },
          ],
          order: [["expirationDate", "ASC"]],
        });

        res.status(200).json(listProductions);
      })
    );

    // Get productions status "produced" to assign to an order from material_id
    router.get(
      "/produced/material/:materialId/center/:centerId",
      global.jsonParser,
      errorMiddleware(async (req, res) => {
        // 1. Get center's protocol IDs
        const centerProtocols = await this.models.Protocol.findAll({
          include: [
            {
              model: this.models.Center,
              where: { id: req.params.centerId },
              attributes: [],
              through: { attributes: [] },
            },
          ],
          attributes: ["id"],
        });
        const centerProtocolIds = centerProtocols.map((p) => p.id);

        // 2. Get productions with their protocols
        let listProductions = await this.models.Production.findAll({
          where: {
            status: "produced",
            materialId: req.params.materialId,
          },
          include: [
            { model: this.models.Material, attributes: ["name"] },
            { model: this.models.Center, attributes: ["centerNumber"] },
            {
              model: this.models.Protocol,
              attributes: ["id", "reference"],
              through: { attributes: [] },
            },
          ],
          order: [["id", "DESC"]],
        });

        // 3. Filter productions
        const filteredProductions = listProductions.filter((prod) => {
          const prodProtocols = prod.Protocols || [];
          if (prodProtocols.length === 0) return true;
          return prodProtocols.some((pp) => centerProtocolIds.includes(pp.id));
        });

        res.status(200).json(filteredProductions);
      })
    );

    // Get a production
    router.get(
      "/:id",
      global.jsonParser,
      errorMiddleware(async (req, res) => {
        let production = await this.models.Production.findOne({
          where: { id: req.params.id },
          include: this.includes.production,
        });
        res.status(200).json(production);
      })
    );

    // get all productions of a shipment
    router.get(
      "/shipment/:shipmentId",
      global.jsonParser,
      errorMiddleware(async (req, res) => {
        let listProductions = await this.models.Production.findAll({
          where: {
            shipmentId: req.params.shipmentId,
          },
          include: [
            {
              model: this.models.Material,
              attributes: ["name"],
            },
          ],
          order: [["id", "DESC"]],
        });
        res.status(200).json(listProductions);
      })
    );

    router.get(
      "/order/:orderId",
      errorMiddleware(async (req, res) => {
        const orderId = req.params.orderId; // get the order ID from the route parameters

        // Find all shipments that are associated with the order
        const shipments = await this.models.Shipment.findAll({
          include: [
            {
              model: this.models.Order,
              as: "Orders",
              where: { id: orderId },
              through: {
                attributes: [], // Exclude join table from output
              },
            },
          ],
        });

        // Extract shipmentIds from the shipments
        const shipmentIds = shipments.map((shipment) => shipment.id);

        // Find all productions that were shipped for the order
        const productions = await this.models.Production.findAll({
          where: { shipmentId: shipmentIds },
          include: [
            {
              model: this.models.Shipment,
              as: "Shipment",
            },
          ],
        });

        res.json(productions);
      })
    );

    // Create a production
    router.post(
      "/",
      global.jsonParser,
      errorMiddleware(async (req, res) => {
        try {
          // 1. Create the production
          let productionCreated = await this.models.Production.create({
            reference: req.body.reference,
            status: req.body.status,
            productionDate: req.body.productionDate,
            expirationDate: req.body.expirationDate,
            batchNumber: req.body.batchNumber,
            materialType: req.body.materialType,
            sendingAuthorization: req.body.sendingAuthorization,
            sendingDate: req.body.sendingDate,
            comment: req.body.comment,
            cdlComment: req.body.cdlComment,
            materialId: req.body.materialId,
            centerId: req.body.centerId,
          });

          // 2. Associate protocols if provided
          if (req.body.protocolIds && req.body.protocolIds.length > 0) {
            await productionCreated.setProtocols(req.body.protocolIds);
          }

          // Audit trail
          AuditLogger.logInstanceCreate(productionCreated, req.user.id);

          // include protocols in the response
          await productionCreated.reload({
            include: [{ model: this.models.Protocol }],
          });

          res.status(200).json(productionCreated);
        } catch (err) {
          res
            .status(500)
            .send("An error occurred while creating the production.");
        }
      })
    );

    // Edit production status to 'destroyed' with a date
    router.put(
      "/destroy",
      global.jsonParser,
      errorMiddleware(async (req, res) => {
        const { ids, destructionDate } = req.body; // array of productions, destructionDate

        for (const id of ids) {
          const production = await this.models.Production.findOne({
            where: { id },
          });
          if (production) {
            await this.models.Production.update(
              {
                status: "destroyed",
                destructionDate: new Date(destructionDate),
              },
              {
                where: {
                  id: id,
                  status: {
                    [Sequelize.Op.ne]: "destroyed", // Only update rows where status is not already 'destroyed'
                  },
                },
              }
            );
            const updatedProduction = await this.models.Production.findOne({
              where: { id },
            });
            AuditLogger.logInstanceUpdate(updatedProduction, req.user.id);
          }
        }

        res.status(200).json({ message: "Productions destroyed successfully" });
      })
    );

    // Edit a production
    router.put(
      "/:id",
      global.jsonParser,
      errorMiddleware(async (req, res) => {
        await this.models.Production.update(req.body, {
          where: { id: req.params.id },
        });
        const productionUpdated = await this.models.Production.findOne({
          where: { id: req.params.id },
        });
        if (!productionUpdated) {
          console.log("No Production instance found with id:", req.params.id);
          return res.status(404).json({ error: "Not Found" });
        }

        // Handle protocol changes
        if (req.body.protocols) {
          await productionUpdated.setProtocols(req.body.protocols);
        }

        AuditLogger.logInstanceUpdate(productionUpdated, req.user.id);

        // Optionally reload with protocols included
        await productionUpdated.reload({
          include: [
            {
              model: this.models.Protocol,
              attributes: ["id", "reference"],
              through: { attributes: [] },
            },
          ],
        });

        res.status(200).json(productionUpdated);
      })
    );

    // Delete a production
    router.delete(
      "/:id",
      global.jsonParser,
      isAdminMiddleware,
      errorMiddleware(async (req, res) => {
        // Find the production to delete
        let productionToDelete = await this.models.Production.findByPk(
          req.params.id
        );

        if (!productionToDelete) {
          return res.status(404).json({ message: "Production not found" });
        }

        // Log the deletion of the production - audit trail
        AuditLogger.logInstanceDelete(productionToDelete, req.user.id);

        // Delete the production
        let productionDeleted = await this.models.Production.destroy({
          where: { id: req.params.id },
        });

        res.status(200).json(productionDeleted);
      })
    );
    return router;
  }
};
