const errorMiddleware = require("../lib/ErrorMiddleware.js");
const express = require("express");

module.exports = class RouteUser {
  constructor(models) {
    this.models = models;
    this.includes = {
      user: [],
    };
  }

  private() {
    let router = express.Router();

    router.get(
      "/",
      global.jsonParser,
      errorMiddleware(async (req, res) => {
        let listUsers = await this.models.User.findAll({
          include: this.includes.user,
          order: [["id", "DESC"]],
        });
        res.status(200).json(listUsers);
      })
    );

    router.get(
      "/users",
      global.jsonParser,
      errorMiddleware(async (req, res) => {
        let users = await this.models.User.findAll({
          attributes: { exclude: ['password'] }, // Exclude password from the returned fields
        });
        res.status(200).json(users);
      })
    );

    router.post(
      "/:id",
      global.jsonParser,
      errorMiddleware(async (req, res) => {
        let userInstance = await this.models.User.findOne({
          where: {
            id: req.params.id,
          },
          include: this.includes.user,
        });
        let userInstanceUpdated = await userInstance.update(req.body);
        res.status(200).json(userInstanceUpdated);
      })
    );

    router.post(
      "/delete/:id",
      global.jsonParser,
      errorMiddleware(async (req, res) => {
        let userInstance = await this.models.User.findOne({
          where: {
            id: req.params.id,
          },
          include: this.includes.user,
        });
        let removed = await userInstance.destroy();
        res.status(200).json(removed);
      })
    );

    router.get(
      "/:id",
      global.jsonParser,
      errorMiddleware(async (req, res) => {
        let userInstance = await this.models.User.findOne({
          where: {
            id: req.params.id,
          },
          include: this.includes.user,
        });
        res.status(200).json(userInstance);
      })
    );

    return router;
  }
};
