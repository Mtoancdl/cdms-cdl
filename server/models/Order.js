module.exports = (sequelize, DataTypes) => {
  let Order = {
    definition: sequelize.define(
      "Order",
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
        tableName: "orders",
        underscored: true,
        timestamps: false,
      }
    ),
    associate: (models) => {},
  };
  return Order;
};
