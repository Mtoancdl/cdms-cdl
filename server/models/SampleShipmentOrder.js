module.exports = (sequelize, DataTypes) => {
  let SampleShipmentOrder = {
    definition: sequelize.define(
      "SampleShipmentOrder",
      {
        id: {
          type: DataTypes.INTEGER,
          autoIncrement: true,
          primaryKey: true,
        },
        status: {
          type: DataTypes.STRING,
          allowNull: false,
          defaultValue: "draft",
        },
        conformity: {
          type: DataTypes.BOOLEAN,
          defaultValue: true,
        },
        deliveryPlace: {
          type: DataTypes.STRING,
        },
        confirmationDate: {
          type: DataTypes.DATE,
        },
        deliveryDate: {
          type: DataTypes.DATE,
        },
        confirmedDeliveryDate: {
          type: DataTypes.DATE,
        },
        confirmedShippingDate: {
          type: DataTypes.DATE,
        },
        confirmedPickupStart: {
          type: DataTypes.TIME,
        },
        confirmedPickupEnd: {
          type: DataTypes.TIME,
        },
        airwaybill: {
          type: DataTypes.STRING,
        },
        carrier: {
          type: DataTypes.STRING,
        },
        comment: {
          type: DataTypes.STRING,
        },
        confirmedById: {
          type: DataTypes.INTEGER,
          allowNull: true,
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
      },
      {
        tableName: "sampleShipmentOrders",
        underscored: true,
        timestamps: false,
      }
    ),
    associate: (models) => {
      // A sample shipment order has many samples
      models.SampleShipmentOrder.belongsToMany(models.Sample, {
        through: "SampleShipmentOrderSamples",
        foreignKey: "sampleShipmentOrderId",
        otherKey: "sampleId",
        as: "samples",
      });
      // A sample shipment order has one sample shipment
      models.SampleShipmentOrder.belongsTo(models.SampleShipment, {
        foreignKey: "sampleShipmentId",
        as: "sampleShipment",
      });
      // A sample shipment is confirmed by one user
      models.SampleShipmentOrder.belongsTo(models.User, {
        foreignKey: "confirmedById",
        as: "ConfirmedBy",
      });
      // A sample shipment is received by one user
      models.SampleShipmentOrder.belongsTo(models.User, {
        foreignKey: "receivedById",
        as: "ReceivedBy",
      });
    },
  };
  return SampleShipmentOrder;
};
