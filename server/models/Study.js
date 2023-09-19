module.exports = (sequelize, DataTypes) => {
  let Study = {
    definition: sequelize.define(
      "Study",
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
        tableName: "studies",
        underscored: true,
        timestamps: false,
      }
    ),
    associate: (models) => {},
  };
  return Study;
};
