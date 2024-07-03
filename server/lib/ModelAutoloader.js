const fs = require("fs");
const path = require("path");
const Sequelize = require("sequelize");
var logger = require("./Logger");
let auditLogger = require ("./AuditLogger");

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

         // Log the loading of the model in the audit trail
        auditLogger.logModelLoad(model.definition.name);

         if (model.definition.options.log) {
          if (model.definition.options.log.tableName) {
            logger.checkTable(model.definition.options.log.tableName)
          }

          if (model.definition.options.log.hooks) {
            var logInfos = false
            if (model.definition.options.log.hooks.indexOf('info') > -1) {
              logInfos = true
            }

            if (logInfos) {
              model.definition.addHook('afterFind', 'logInfo', function (instance) {
                //avoid getting details on findAll methods
                if (!(instance instanceof Array)) {
                  return logger.getLastLogdetails(instance)
                } else return true
              })
            }
            if (model.definition.options.log.hooks.indexOf('create') > -1) {
              model.definition.addHook('afterCreate', 'logCreate', function (instance, options) {
                logger.logInstanceCreate(instance, options.userId)
                if (logInfos) {
                  return logger.getLastLogdetails(instance)
                } else return true
              })
            }
            if (model.definition.options.log.hooks.indexOf('update') > -1) {
              model.definition.addHook('beforeUpdate', 'cleanLog', function (instance) {
                return logger.cleanLastLogDetails(instance)
              })
              model.definition.addHook('afterUpdate', 'logUpdate', function (instance) {
                logger.logInstanceUpdate(instance, instance.userId)
                if (logInfos) {
                  return logger.getLastLogdetails(instance)
                } else return true
              })
            }
            if (model.definition.options.log.hooks.indexOf('delete') > -1) {
              model.definition.addHook('afterDestroy', 'logDestroy', function (instance) {
                return logger.logInstanceDelete(instance, instance.userId)
              })
            }
          }
        }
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

  getSequelize() {
    return this.sequelize;
  }
};
