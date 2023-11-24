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
        status: {
          type: DataTypes.STRING,
        },
        order_date: {
          type: DataTypes.DATE,
        },
      },
      {
        tableName: "orders",
        underscored: true,
        timestamps: false,
      }
    ),
    associate: (models) => {
      models.Order.belongsTo(models.Center, {
        foreignKey: "center",
        targetKey: "name",
      });
      models.Order.hasMany(models.Kit, {
        foreignKey: "order",
        sourceKey: "name",
      });
    },
  };
  return Order;
};
