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
            allowNull: false,
          },
          estimatedDeliveryDate: {
            type: DataTypes.DATE,
            default: null,
          },
          deliveryDate: {
            type: DataTypes.DATE,
            default: null,
          },
          confirmedDeliveryDate: {
            type: DataTypes.DATE,
            default: null,
          },
          packingSlip: {
            type: DataTypes.STRING,
            allowNull: false, 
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
  