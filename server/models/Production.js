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
        name: {
          type: DataTypes.STRING,
        },
        status: {
          type: DataTypes.STRING,
        },
        production_date: {
          type: DataTypes.DATE,
        },
        expiration_date: {
          type: DataTypes.DATE,
        },
        batch_number: {
          type: DataTypes.STRING,
        }
      },
      {
        tableName: "productions",
        underscored: true,
        timestamps: false,
      }
    ),
    associate: (models) => {
      models.Production.belongsTo(models.StudyMaterial, {
        foreignKey: "study_material",
        targetKey: "name",
      });
      models.Production.belongsTo(models.Center, {
        foreignKey: "center",
        targetKey: "name",
      });
    },
  };
  return Production;
};
