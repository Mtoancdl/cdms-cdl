const errorMiddleware = require("../lib/ErrorMiddleware.js");
const express = require("express");
const Sequelize = require("sequelize");
const isAdminMiddleware = require("../lib/isAdminMiddleware.js");
const AuditLogger = require("../lib/AuditLogger.js");

module.exports = class RouteUser {
  constructor(models) {
    this.models = models;
    this.includes = {
      material: [],
    };
  }

  private() {
    let router = express.Router();

    // Get all Materials by study (sponsors view in the study)
    router.get(
      "/study/:studyId",
      global.jsonParser,
      errorMiddleware(async (req, res, next) => {
        try {
          let studyId = req.params.studyId;
          let materials = await this.models.Material.findAll({
            where: { studyId: studyId },
            order: [
              [
                Sequelize.literal(
                  `CASE type WHEN 'material' THEN 1 WHEN 'supply' THEN 2 WHEN 'reagent' THEN 3 WHEN 'document' THEN 4 END`
                ),
              ],
              ["id", "DESC"],
            ],
          });
          res.status(200).json(materials);
        } catch (error) {
          console.log(error);
          next(error);
        }
      })
    );

    // Get all Materials by study - total count, attributed count, destroyed count, available count, and protocols (cdl view )
    router.get(
      "/study/:studyId/stock",
      global.jsonParser,
      errorMiddleware(async (req, res, next) => {
        try {
          let studyId = req.params.studyId;
          let materials = await this.models.Material.findAll({
            where: { studyId: studyId },
            order: [
              [
                Sequelize.literal(
                  `CASE type WHEN 'material' THEN 1 WHEN 'supply' THEN 2 WHEN 'reagent' THEN 3 WHEN 'document' THEN 4 END`
                ),
              ],
              ["id", "ASC"],
            ],
            include: [
              {
                model: this.models.Production,
                as: "Productions",
                attributes: ["id", "status"],
                separate: true,
              },
              {
                model: this.models.Protocol,
                as: "Protocols",
                through: { attributes: [] }, // exclude the join table attributes
              },
            ],
          });
          const materialsWithProductionCount = materials.map((material) => {
            const totalProductions = material.Productions.length;
            const atCenterProductions = material.Productions.filter(
              (production) => production.status === "at center"
            ).length;
            const availableProductions = material.Productions.filter(
              (production) => production.status === "produced"
            ).length;
            const destroyedProductions = material.Productions.filter(
              (production) =>
                production.status === "destroyed" ||
                production.status === "lost"
            ).length;
            const attributedProductions = material.Productions.filter(
              (production) => production.status === "attributed to patient"
            ).length;
            const inTransitProductions = material.Productions.filter(
              (production) => production.status === "in transit"
            ).length;
            const materialData = material.get({ plain: true });
            delete materialData.Productions; // remove Productions from the material data
            return {
              ...materialData,
              productionCount: totalProductions,
              availableCount: availableProductions,
              atCenterCount: atCenterProductions,
              destructionCount: destroyedProductions,
              attributedCount: attributedProductions,
              inTransitCount: inTransitProductions,
            };
          });
          res.status(200).json(materialsWithProductionCount);
        } catch (error) {
          console.log(error);
          next(error);
        }
      })
    );

    // Get all Materials by center, their stock and expiration note
    router.get(
      "/center/:centerId",
      global.jsonParser,
      errorMiddleware(async (req, res, next) => {
        try {
          let centerId = req.params.centerId;
          let center = await this.models.Center.findByPk(centerId);
          if (!center) {
            return res.status(404).json({ error: "Center not found" });
          }
          let studyId = center.studyId;

          // get materials that have the same protocols as the center
          let materials = await this.models.Material.findAll({
            where: { studyId: studyId },
            include: [
              {
                model: this.models.Production,
                as: "Productions",
                where: { centerId: centerId, status: "at center" },
                required: false,
              },
              {
                model: this.models.Protocol,
                as: "Protocols",
                required: true,
                through: {
                  attributes: [],
                },
                include: [
                  {
                    model: this.models.Center,
                    as: "Centers",
                    where: { id: centerId },
                    attributes: [],
                    through: {
                      attributes: [],
                    },
                  },
                ],
              },
            ],
            attributes: {
              include: [
                [
                  Sequelize.fn("COUNT", Sequelize.col("Productions.id")),
                  "productionCount",
                ],
                [
                  Sequelize.literal(`(
                    SELECT COUNT(*)
                    FROM productions AS ExpiringProductions
                    WHERE 
                      ExpiringProductions.material_id = Material.id AND
                      ExpiringProductions.center_id = ${centerId} AND
                      ExpiringProductions.status = 'at center' AND
                      DATE(ExpiringProductions.expiration_date) BETWEEN DATE(UTC_TIMESTAMP()) AND DATE_ADD(DATE(UTC_TIMESTAMP()), INTERVAL 1 MONTH)
                  )`),
                  "expiringProductionCount",
                ],
                [
                  Sequelize.literal(`(
                    SELECT COUNT(*)
                    FROM productions AS ExpiredProductions
                    WHERE 
                      ExpiredProductions.material_id = Material.id AND
                      ExpiredProductions.center_id = ${centerId} AND
                      ExpiredProductions.status = 'at center' AND
                      DATE(ExpiredProductions.expiration_date) < DATE(UTC_TIMESTAMP())
                  )`),
                  "expiredProductionCount",
                ],
              ],
            },
            group: ["Material.id"],
            order: [
              ["type", "ASC"],
              [
                Sequelize.literal(
                  "CASE type WHEN 'material' THEN 1 WHEN 'supply' THEN 2 WHEN 'reagent' THEN 3 WHEN 'document' THEN 4 END"
                ),
                "ASC",
              ],
              ["name", "ASC"],
            ],
            subQuery: false,
          });

          let formattedMaterials = materials.map((material) => {
            const expiringProductionCount = material.getDataValue(
              "expiringProductionCount"
            );
            const expiredProductionCount = material.getDataValue(
              "expiredProductionCount"
            );
            let notes = "";
            if (expiredProductionCount > 0) {
              notes +=
                expiredProductionCount === 1
                  ? "⚠️ 1 has expired"
                  : `⚠️ ${expiredProductionCount} have expired`;
            }
            if (expiringProductionCount > 0) {
              if (notes) notes += " and ";
              notes +=
                expiringProductionCount === 1
                  ? "1 is expiring in the next 30 days"
                  : `${expiringProductionCount} are expiring in the next 30 days`;
            }
            return {
              id: material.id,
              name: material.name,
              type: material.type,
              status: material.status,
              productionCount: material.getDataValue("productionCount"),
              expiringProductionCount: expiringProductionCount,
              expiredProductionCount: expiredProductionCount,
              notes: notes,
              productions: material.Productions 

            };
          });

          res.status(200).json(formattedMaterials);
        } catch (error) {
          console.log(error);
          next(error);
        }
      })
    );

    // Get materials stock by center from old protocols 
    router.get(
      "/center/:centerId/old-protocols",
      global.jsonParser,
      errorMiddleware(async (req, res, next) => {
        try {
          let centerId = req.params.centerId;
          let center = await this.models.Center.findByPk(centerId);
          if (!center) {
            return res.status(404).json({ error: "Center not found" });
          }
          let currentProtocols = await center.getProtocols();

          // get all materials that have productions associated with the center
          let materials = await this.models.Material.findAll({
            include: [
              {
                model: this.models.Production,
                as: "Productions",
                where: { centerId: centerId },
                required: true,
                attributes: [],
              },
            ],
          });

          let oldProtocolMaterials = await Promise.all(
            materials.map(async (material) => {
              let materialProtocols = await material.getProtocols();
              if (!currentProtocols.some((protocol) =>
                materialProtocols.includes(protocol)
              )) {
                // fetch the productions associated with the center
                let productions = await material.getProductions({ where: { centerId: centerId, status: "at center" } });
                let productionCount = productions.length;
                let expiringProductionCount = productions.filter(production => 
                  new Date(production.expiration_date) >= new Date() &&
                  new Date(production.expiration_date) <= new Date().setMonth(new Date().getMonth() + 1)
                ).length;
                let expiredProductionCount = productions.filter(production => 
                  new Date(production.expiration_date) < new Date()
                ).length;

                // generate the notes
                let notes = "";
                if (expiredProductionCount > 0) {
                  notes +=
                    expiredProductionCount === 1
                      ? "⚠️ 1 has expired"
                      : `⚠️ ${expiredProductionCount} have expired`;
                }
                if (expiringProductionCount > 0) {
                  if (notes) notes += " and ";
                  notes +=
                    expiringProductionCount === 1
                      ? "1 is expiring in the next 30 days"
                      : `${expiringProductionCount} are expiring in the next 30 days`;
                }

                return {
                  id: material.id,
                  name: material.name,
                  type: material.type,
                  status: material.status,
                  productionCount: productionCount,
                  expiringProductionCount: expiringProductionCount,
                  expiredProductionCount: expiredProductionCount,
                  notes: notes,
                };
              } else {
                return null;
              }
            })
          );

          oldProtocolMaterials = oldProtocolMaterials.filter(material => material !== null);
          res.status(200).json(oldProtocolMaterials);
        } catch (error) {
          console.log(error);
          next(error);
        }
      })
    );


    // Get all Materials by center for an order
    router.get(
      "/center/:centerId/order",
      global.jsonParser,
      errorMiddleware(async (req, res, next) => {
        try {
          let centerId = req.params.centerId;
          let center = await this.models.Center.findByPk(centerId);
          if (!center) {
            return res.status(404).json({ error: "Center not found" });
          }
          let studyId = center.studyId;

          let materials = await this.models.Material.findAll({
            where: { studyId: studyId },
            include: [
              {
                model: this.models.Production,
                as: "Productions",
                where: { centerId: centerId, status: "at center" },
                required: false,
                attributes: [],
              },
              {
                model: this.models.Protocol,
                as: "Protocols",
                required: true,
                through: {
                  attributes: [],
                },
                include: [
                  {
                    model: this.models.Center,
                    as: "Centers",
                    where: { id: centerId },
                    attributes: [],
                    through: {
                      attributes: [],
                    },
                  },
                ],
              },
            ],
          });

          res.status(200).json(materials);
        } catch (error) {
          console.log(error);
          next(error);
        }
      })
    );

    // Get all Materials
    router.get(
      "/",
      global.jsonParser,
      errorMiddleware(async (req, res) => {
        let listMaterials = await this.models.Material.findAll({
          include: this.includes.material,
          order: [["id", "DESC"]],
        });
        res.status(200).json(listMaterials);
      })
    );

    // Create a Material
    router.post(
      "/",
      global.jsonParser,
      isAdminMiddleware,
      errorMiddleware(async (req, res) => {
        const allowedFields = ['name', 'studyId', 'protocolId', 'type', 'status'];
        const filteredBody = Object.keys(req.body)
          .filter(key => allowedFields.includes(key))
          .reduce((obj, key) => {
            obj[key] = req.body[key];
            return obj;
          }, {});

        let materialCreated = await this.models.Material.create(filteredBody);

        const protocolId = req.body.protocolId;
        if (protocolId) {
          const Protocol = this.models.Protocol;
          const protocol = await Protocol.findByPk(protocolId);
          // If the protocol was found, associate the material with the protocol
          if (protocol) {
            await materialCreated.addProtocol(protocol);
          }
        }

        // AuditLogger.logInstanceCreate(materialCreated, req.user.id);
        res.status(200).json(materialCreated);
      })
    );

    // Get a Material
    router.get(
      "/:id",
      global.jsonParser,
      errorMiddleware(async (req, res) => {
        let material = await this.models.Material.findOne({
          where: { id: req.params.id },
          include: this.includes.material,
        });
        res.status(200).json(material);
      })
    );

    // Update a Material
    router.put(
      "/:id",
      global.jsonParser,
      errorMiddleware(async (req, res) => {
        await this.models.Material.update(req.body, {
          where: {
            id: req.params.id,
          },
        });

        // After updating, retrieve the updated material
        let updatedMaterial = await this.models.Material.findOne({
          where: {
            id: req.params.id,
          },
        });

        res.status(200).json(updatedMaterial);
      })
    );

    // Delete a Material
    router.delete(
      "/:id",
      global.jsonParser,
      isAdminMiddleware,
      errorMiddleware(async (req, res) => {
        let materialDeleted = await this.models.Material.destroy({
          where: {
            id: req.params.id,
          },
        });
        res.status(200).json(materialDeleted);
      })
    );

    return router;
  }
};
