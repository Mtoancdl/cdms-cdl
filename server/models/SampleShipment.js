module.exports = (sequelize, DataTypes) => {
  let SampleShipment = {
    definition: sequelize.define(
      "SampleShipment",
      {
        id: {
          type: DataTypes.INTEGER,
          autoIncrement: true,
          primaryKey: true,
        },
        reference: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        address: {
          type: DataTypes.TEXT,
          allowNull: false,
        },
        status: {
          type: DataTypes.STRING,
          allowNull: false,
          defaultValue: "draft",
        },
        sendingDate: {
          type: DataTypes.DATE,
        },
        expectedShippingDate: {
          type: DataTypes.DATE,
        },
        pickupStart: {
          type: DataTypes.TIME,
        },
        pickupEnd: {
          type: DataTypes.TIME,
        },
        comment: {
          type: DataTypes.STRING,
        },
        userId: {
          type: DataTypes.INTEGER,
          allowNull: false,
          references: {
            model: "users",
            key: "id",
          },
        },
        centerId: {
          type: DataTypes.INTEGER,
          allowNull: false,
          references: {
            model: "centers",
            key: "id",
          },
        },
      },
      {
        tableName: "sampleShipments",
        underscored: true,
        timestamps: false,
      }
    ),
    associate: (models) => {
      // A sample shipment has many samples
      models.SampleShipment.hasMany(models.Sample, {
        foreignKey: "sampleShipmentId",
        as: "samples",
      });
      // A sample shipment has one center
      models.SampleShipment.belongsTo(models.Center, {
        foreignKey: "centerId",
        as: "Center",
      });
      // A sample shipment is created by one user
      models.SampleShipment.belongsTo(models.User, {
        foreignKey: "userId",
        as: "User",
      });
      // A sample shipment has many sample shipment orders
      models.SampleShipment.hasMany(models.SampleShipmentOrder, {
        foreignKey: "sampleShipmentId",
        as: "sampleShipmentOrders",
      });
    },
  };
  return SampleShipment;
};
