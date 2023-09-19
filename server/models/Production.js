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
      },
      {
        tableName: "productions",
        underscored: true,
        timestamps: false,
      }
    ),
    associate: (models) => {},
  };
  return Production;
};
