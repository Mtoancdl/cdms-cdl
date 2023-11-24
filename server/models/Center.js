module.exports = (sequelize, DataTypes) => {
  let Center = {
    definition: sequelize.define(
      "Center",
      {
        id: {
          type: DataTypes.INTEGER,
          autoIncrement: true,
          primaryKey: true,
        },
        name: {
          type: DataTypes.STRING,
        },
        address: {
          type: DataTypes.STRING,
        },
        city: {
          type: DataTypes.STRING,
        },
        country: {
          type: DataTypes.STRING,
        },
      },
      {
        tableName: "centers",
        underscored: true,
        timestamps: false,
      }
    ),
    associate: (models) => {
      models.Center.hasMany(models.Production, {
        foreignKey: "center",
        sourceKey: "name",
      }),
      models.Center.belongsTo(models.Study, {
        foreignKey: "study",
        targetKey: "name",
      }),
      models.Center.hasMany(models.Order, {
        foreignKey: "center",
        sourceKey: "name",
      });
    },
  };
  return Center;
};
