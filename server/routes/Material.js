const errorMiddleware = require("../lib/ErrorMiddleware.js");
const express = require("express");

module.exports = class RouteUser {
  constructor(models) {
    this.models = models;
    this.includes = {
      material: [],
    };
  }

  private() {
    let router = express.Router();

    // Get all Materials by study
    router.get(
      "/study/:studyId",
      global.jsonParser,
      errorMiddleware(async (req, res, next) => {
        try {
          let studyId = req.params.studyId;
          let materials = await this.models.Material.findAll({
            where: { studyId: studyId },
            order: [["id", "DESC"]],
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
      errorMiddleware(async (req, res) => {
        let materialCreated = await this.models.Material.create({
          name: req.body.name,
          status: req.body.status,
          stock: req.body.stock,
          studyId: req.body.studyId
        });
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
        let materialUpdated = await this.models.Material.update(
          {
            name: req.body.name,
            status: req.body.status,
            stock: req.body.stock,
            studyId: req.body.studyId
          },
          {
            where: {
              id: req.params.id,
            },
          }
        );
        res.status(200).json(materialUpdated);
      })
    );

    // Delete a Material
    router.delete(
      "/:id",
      global.jsonParser,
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
