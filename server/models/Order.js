module.exports = (sequelize, DataTypes) => {
  let Order = sequelize.define(
      "Order",
      {
        id: {
          type: DataTypes.INTEGER,
          autoIncrement: true,
          primaryKey: true,
        },
        status: {
          type: DataTypes.STRING,
        },
        order_date: {
          type: DataTypes.DATE,
        },
        sending_date: {
          type: DataTypes.DATE,
        },
        comment: {
          type: DataTypes.STRING,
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
        tableName: "orders",
        underscored: true,
        timestamps: false,
      }
    );

  Order.associate = (models) => {
      models.Order.belongsTo(models.Center, {
        foreignKey: 'centerId', 
        targetKey: 'id'
      });
    };
  
  return Order;
};
