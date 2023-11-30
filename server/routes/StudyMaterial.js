const errorMiddleware = require("../lib/ErrorMiddleware.js");
const express = require("express");

module.exports = class RouteUser {
  constructor(models) {
    this.models = models;
    this.includes = {
      kit: [],
    };
  }

  private() {
    let router = express.Router();

    router.get(
      "/",
      global.jsonParser,
      errorMiddleware(async (req, res) => {
        let listKits = await this.models.StudyMaterial.findAll({
          include: this.includes.kit,
          order: [["id", "DESC"]],
        });
        res.status(200).json(listKits);
      })
    );

    router.post(
      "/",
      global.jsonParser,
      errorMiddleware(async (req, res) => {
        let studyMaterialCreated = await this.models.StudyMaterial.create({
          name: req.body.name,
          status: req.body.status,
          protocolNumber: req.body.protocolNumber,
          stock: req.body.stock,
          studyId: req.body.studyId
        });
        res.status(200).json(studyMaterialCreated);
      })
    );

    router.get(
      "/:id",
      global.jsonParser,
      errorMiddleware(async (req, res) => {
        let studyMaterial = await this.models.StudyMaterial.findOne({
          where: { id: req.params.id },
          include: this.includes.kit,
        });
        res.status(200).json(studyMaterial);
      })
    );

    router.put(
      "/:id",
      global.jsonParser,
      errorMiddleware(async (req, res) => {
        let studyMaterialUpdated = await this.models.StudyMaterial.update(
          {
            name: req.body.name,
            status: req.body.status,
            protocolNumber: req.body.protocolNumber,
            stock: req.body.stock,
            studyId: req.body.studyId
          },
          {
            where: {
              id: req.params.id,
            },
          }
        );
        res.status(200).json(studyMaterialUpdated);
      })
    );

    router.delete(
      "/:id",
      global.jsonParser,
      errorMiddleware(async (req, res) => {
        let studyMaterialDeleted = await this.models.StudyMaterial.destroy({
          where: {
            id: req.params.id,
          },
        });
        res.status(200).json(studyMaterialDeleted);
      })
    );
    

    return router;
  }
};
