module.exports = (sequelize, DataTypes) => {
  let Sample = {
    definition: sequelize.define(
      "Sample",
      {
        id: {
          type: DataTypes.INTEGER,
          autoIncrement: true,
          primaryKey: true,
        },
        patientId: {
          type: DataTypes.INTEGER,
          allowNull: false,
          references: {
            model: "patients",
            key: "id",
          },
        },
        sampleShipmentId: {
          type: DataTypes.INTEGER,
          allowNull: false,
          references: {
            model: "sampleShipments",
            key: "id",
          },
        },
        analysisId: {
          type: DataTypes.INTEGER,
          allowNull: false,
          references: {
            model: "analyses",
            key: "id",
          },
        },
        quantitySent: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        quantityReceived: {
          type: DataTypes.INTEGER,
        },
        primary: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: false,
        },
      },
      {
        tableName: "samples",
        underscored: true,
        timestamps: false,
      }
    ),
    associate: (models) => {
      // A sample belongs to a patient
      models.Sample.belongsTo(models.Patient, {
        foreignKey: "patientId",
        as: "patient",
      });
      // A sample belongs to a sample shipment
      models.Sample.belongsTo(models.SampleShipment, {
        foreignKey: "sampleShipmentId",
        as: "sampleShipment",
      });
      // A sample belongs to an analysis
      models.Sample.belongsTo(models.Analysis, {
        foreignKey: "analysisId",
        as: "analysis",
      });
      // a sample has many visits
      models.Sample.belongsToMany(models.Visit, {
        through: "sample_visits",
        foreignKey: "sampleId",
        otherKey: "visitId",
        as: "visits",
      });
      // A sample can have many sample shipment orders
      models.Sample.belongsToMany(models.SampleShipmentOrder, {
        through: "SampleShipmentOrderSamples",
        foreignKey: "sampleId",
        otherKey: "sampleShipmentOrderId",
        as: "sampleShipmentOrders",
      });
    },
  };
  return Sample;
};
