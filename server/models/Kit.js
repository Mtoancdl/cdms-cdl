module.exports = (sequelize, DataTypes) => {
  let Kit = {
    definition: sequelize.define(
      "Kit",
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
        tableName: "kits",
        underscored: true,
        timestamps: false,
      }
    ),
    associate: (models) => {},
  };
  return Kit;
};
