const fs = require("fs");
const path = require("path");
const Sequelize = require("sequelize");
var logger = require("./Logger");

module.exports = class ModelsAutoloader {
  constructor(config) {
    this.BASE_PATH = path.join(__dirname, "../", "/models");
    this.models = {};
    this.config = config;
    this.sequelize = new Sequelize(
      this.config.database,
      this.config.username,
      this.config.password,
      this.config.sequelizeOptions
    );
  }

  async load() {
    try {
      let models = [];
      fs.readdirSync(this.BASE_PATH).forEach((file) => {
        console.log(`Loading model from file: ${file}`);
        var fullPath = path.join(this.BASE_PATH, file);
        let model = require(fullPath)(this.sequelize, Sequelize.DataTypes);
        this.models[model.definition.name] = model.definition;
        models[model.definition.name] = model;
        logger.info(`Model ${model.definition.name} loaded`);
      });
      Object.values(models)
        .filter((model) => typeof model.associate === "function")
        .forEach((model) => model.associate(this.models));
      if (this.config.forceSync) logger.warn("Sequelize running on sync mode");
      if (this.config.forceSync)
        await this.sequelize.query("SET FOREIGN_KEY_CHECKS = 0", { raw: true });
      await this.sequelize.sync({ force: this.config.forceSync });
      if (this.config.forceSync)
        await this.sequelize.query("SET FOREIGN_KEY_CHECKS = 1", { raw: true });
    } catch (error) {
      console.error(error);
    }
  }

  getModels() {
    return this.models;
  }
};
