module.exports = (sequelize, DataTypes) => {
    let Shipment = {
      definition: sequelize.define(
        "Shipment",
        {
          id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
          },
          status: {
            type: DataTypes.STRING,
          },
          sendingDate: {
            type: DataTypes.DATE,
          },
          estimatedDeliveryDate: {
            type: DataTypes.DATE,
          },
          deliveryDate: {
            type: DataTypes.DATE,
          },
          confirmedDeliveryDate: {
            type: DataTypes.DATE,
          },
          packingSlip: {
            type: DataTypes.STRING,
          },
          comment: {
            type: DataTypes.STRING,
            defaultValue: "",
          },
        },
        {
          tableName: "shipments",
          underscored: true,
          timestamps: false,
        }
        ),
        associate:(models) => {
        models.Shipment.belongsTo(models.Order, {
          foreignKey: 'orderId', 
          targetKey: 'id'
        });
       
      },
    };
    
    return Order;
  };
  