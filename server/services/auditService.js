const ModelsAutoloader = require('../lib/ModelsAutoloader');
const config = require('./path/to/your/config');

// Initialize ModelsAutoloader to access sequelize
const modelsLoader = new ModelsAutoloader(config);
const sequelize = modelsLoader.getSequelize();

const getAuditTrail = async (tableName) => {
  const auditTableName = `${tableName}_audit`;
  try {
    return await sequelize.query(`SELECT * FROM ${auditTableName}`, {
      type: sequelize.QueryTypes.SELECT,
    });
  } catch (error) {
    console.error('Error fetching audit trail:', error);
    throw error;
  }
};

module.exports = {
  getAuditTrail,
};