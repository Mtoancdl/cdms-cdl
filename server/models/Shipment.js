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
            type: DataTypes.ENUM,
            values: ['programmed', 'shipped', 'in transit', 'delivered', 'received', 'lost'],
            allowNull: false,
            defaultValue: 'shipped',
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
          carrier: {
            type: DataTypes.STRING,
            allowNull: false,
          },
          shipedQuantity: {
            type: DataTypes.INTEGER,
            allowNull: false,
          },
          shipedById: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
              model: 'users',
              key: 'id'
            }
          },
          receivedById: {
            type: DataTypes.INTEGER,
            allowNull: true,
            references: {
              model: 'users',
              key: 'id'
            }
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
        associate: (models) => {
          // a shipment can ship many orders
          models.Shipment.belongsToMany(models.Order, {
            through: 'OrderShipments', // this is the join table
            foreignKey: 'shipmentId',
            otherKey: 'orderId'
          });
          // a shipment can ship many productions
          models.Shipment.hasMany(models.Production, {
            foreignKey: 'shipmentId',
            as: 'productions'
          });
          // a shipment is shipped by a user
          models.Shipment.belongsTo(models.User, {
            foreignKey: 'shipedById',
            as: 'shipedBy'
          });
        }
       
      };
    
    return Shipment;
  };
  