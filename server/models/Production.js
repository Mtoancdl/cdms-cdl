module.exports = (sequelize, DataTypes) => {
  let Production = sequelize.define(
      "Production",
      {
        id: {
          type: DataTypes.INTEGER,
          autoIncrement: true,
          primaryKey: true,
        },
        reference: {
          type: DataTypes.INTEGER,
        },
        status: {
          type: DataTypes.STRING,
        },
        productionDate: {
          type: DataTypes.DATE,
        },
        expirationDate: {
          type: DataTypes.DATE,
        },
        batchNumber: {
          type: DataTypes.NUMBER,
        },
        materialType: {
          type: DataTypes.STRING,
        },
        sendingAuthorization: {
          type: DataTypes.STRING,
        },
        sendingDate: {
          type: DataTypes.DATE,
        },
        comment: {
          type: DataTypes.STRING,
        },
      },
      {
        tableName: "productions",
        underscored: true,
        timestamps: false,
      }
    );

  Production.associate = (models) => {
      models.Production.belongsTo(models.StudyMaterial, {
        foreignKey: "study_material",
        targetKey: "name",
      });
      models.Production.belongsTo(models.Center, {
        foreignKey: "center",
        targetKey: "name",
      });
    };
    
  return Production;
};
