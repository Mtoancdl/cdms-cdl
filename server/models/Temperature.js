module.exports = (sequelize, DataTypes) => {
  let Temperature = {
    definition: sequelize.define(
      "Temperature",
      {
        id: {
          type: DataTypes.INTEGER,
          autoIncrement: true,
          primaryKey: true,
        },
        name: {
          type: DataTypes.STRING,
          allowNull: false,
          unique: true,
        },
      },
      {
        tableName: "temperatures",
        underscored: true,
        timestamps: false,
      }
    ),
    associate: (models) => {
      // A temperature can be associated with multiple analyses
      models.Temperature.hasMany(models.Analysis, {
        foreignKey: "TemperatureId",
        as: "analyses",
      });
    },
  };
  return Temperature;
};
