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
      models.Production.belongsTo(models.Kit, {
        foreignKey: "kit",
        targetKey: "name",
      });
    },
  };
  return Production;
};
