const errorMiddleware = require("../lib/ErrorMiddleware.js");
const express = require("express");
const Sequelize = require("sequelize");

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
                type: "material", // Only include materials with type 'material'
              },
              attributes: ["name"], // get the 'name' of material
            },
            {
              model: this.models.Center,
              attributes: ["centerNumber"], // get the 'centerNumber'
            },
            ...this.includes.production,
          ],
          order: [["id", "DESC"]],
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
              where: {
                type: "material",
              },
            },
            {
              model: this.models.Center,
              attributes: ["centerNumber"],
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

    // get expiring productions for a center
    router.get(
      "/center/:id/expiring",
      global.jsonParser,
      errorMiddleware(async (req, res) => {
        let today = new Date();
        today.setHours(0, 0, 0, 0); // set time to 00:00:00.000 to include earlier hours of today
        let inOneMonth = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000);

        let listProductions = await this.models.Production.findAll({
          where: {
            centerId: req.params.id,
            status: "at center",
            expirationDate: {
              [Sequelize.Op.between]: [today, inOneMonth],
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
      "/produced/material/:materialId",
      global.jsonParser,
      errorMiddleware(async (req, res) => {
        let listProductions = await this.models.Production.findAll({
          where: {
            status: "produced",
            materialId: req.params.materialId,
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
          order: [["id", "DESC"]],
        });
        res.status(200).json(listProductions);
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

    // Create a production
    router.post(
      "/",
      global.jsonParser,
      errorMiddleware(async (req, res) => {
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
          materialId: req.body.materialId,
          centerId: req.body.centerId,
        });
        res.status(200).json(productionCreated);
      })
    );

    // Edit production status to 'destroyed' with a date in comment
    router.put(
      "/destroy",
      global.jsonParser,
      errorMiddleware(async (req, res) => {
        const { ids } = req.body; // array of productions

        await this.models.Production.update(
          {
            status: 'destroyed',
            comment: `destroyed on ${new Date().toISOString().split('T')[0]}`, // 'YYYY-MM-DD'
          },
          {
            where: {
              id: {
                [Sequelize.Op.in]: ids,
              },
            },
          }
        );

        res.status(200).json({ message: 'Productions destroyed successfully' });
      })
    );


    // Edit a production
    router.put(
      "/:id",
      global.jsonParser,
      errorMiddleware(async (req, res) => {
        let productionUpdated = await this.models.Production.update(
          {
            reference: req.body.reference,
            status: req.body.status,
            productionDate: req.body.productionDate,
            expirationDate: req.body.expirationDate,
            batchNumber: req.body.batchNumber,
            materialType: req.body.materialType,
            sendingAuthorization: req.body.sendingAuthorization,
            sendingDate: req.body.sendingDate,
            comment: req.body.comment,
            materialId: req.body.materialId,
            centerId: req.body.centerId,
          },
          { where: { id: req.params.id } }
        );
        res.status(200).json(productionUpdated);
      })
    );

    // Delete a production
    router.delete(
      "/:id",
      global.jsonParser,
      errorMiddleware(async (req, res) => {
        let productionDeleted = await this.models.Production.destroy({
          where: { id: req.params.id },
        });
        res.status(200).json(productionDeleted);
      })
    );

    return router;
  }
};
