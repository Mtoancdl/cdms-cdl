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
          values: [
            "programmed",
            "shipped",
            "delivered",
            "received",
            "lost",
            "cancelled",
            "draft"
          ],
          allowNull: false,
          defaultValue: "shipped",
        },
        sendingDate: {
          type: DataTypes.DATE,
          allowNull: false,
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
        carrierOrderDate: {
          type: DataTypes.DATE,
          allowNull: false,
        },
        preparationDate: {
          type: DataTypes.DATE,
          allowNull: false,
        },
        packageDetails: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        shippedQuantity: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        shippedById: {
          type: DataTypes.INTEGER,
          allowNull: false,
          references: {
            model: "users",
            key: "id",
          },
        },
        receivedById: {
          type: DataTypes.INTEGER,
          allowNull: true,
          references: {
            model: "users",
            key: "id",
          },
        },
        comment: {
          type: DataTypes.STRING,
          defaultValue: "",
        },
        draftOrder: {
          type: DataTypes.INTEGER,
          allowNull: true,
        },
        draftData: {
          type: DataTypes.TEXT,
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
        through: "OrderShipments", // this is the join table
        foreignKey: "shipmentId",
        otherKey: "orderId",
      });
      // a shipment can ship many productions
      models.Shipment.hasMany(models.Production, {
        foreignKey: "shipmentId",
        as: "productions",
      });
      // a shipment is shipped by a user
      models.Shipment.belongsTo(models.User, {
        foreignKey: "shippedById",
        as: "shippedBy",
      });
      // a shipment is received by a user
      models.Shipment.belongsTo(models.User, {
        foreignKey: "receivedById",
        as: "receivedBy",
      });
      // a shipment has many aors
      models.Shipment.hasMany(models.AOR, {
        foreignKey: "shipmentId",
      });
    },
  };

  return Shipment;
};
