module.exports = (sequelize, DataTypes) => {
  let Production = {
    definition: sequelize.define(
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
          type: DataTypes.INTEGER,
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
          defaultValue: "",
        },
        studyMaterialId: {
          type: DataTypes.INTEGER,
          references: {
            model: 'study_materials', 
            key: 'id'
          }
        },
        centerId: {
          type: DataTypes.INTEGER,
          references: {
            model: 'centers', 
            key: 'id'
          }
        },
      },
      {
        tableName: "productions",
        underscored: true,
        timestamps: false,
      }
      ),
      associate: (models) => {
      models.Production.belongsTo(models.StudyMaterial, {
        foreignKey: 'studyMaterialId', 
        targetKey: 'id' 
      });
      models.Production.belongsTo(models.Center, {
        foreignKey: 'centerId', 
        targetKey: 'id' 
      });
    },
  };

  return Production;
};
