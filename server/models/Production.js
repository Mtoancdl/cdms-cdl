module.exports = (sequelize, DataTypes) => {
  let Production = {
    definition: sequelize.define(
      "Production",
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
        status: {
          type: DataTypes.ENUM,
          values: [
            "produced",
            "shipped",
            "at center",
            "attributed to patient",
            "in transit",
            "stored",
            "destroyed",
            "lost",
          ],
          allowNull: false,
          defaultValue: "produced",
        },
        productionDate: {
          type: DataTypes.DATE,
          allowNull: false,
        },
        expirationDate: {
          type: DataTypes.DATE,
          allowNull: true,
          validate: {
            isAfterProductionDate(value) {
              if (
                value &&
                this.productionDate &&
                value <= this.productionDate
              ) {
                throw new Error(
                  "Expiration date must be after production date"
                );
              }
            },
          },
        },
        attributionDate: {
          type: DataTypes.DATE,
          allowNull: true,
        },
        patientNumber: {
          type: DataTypes.STRING,
          allowNull: true,
        },
        destructionDate: {
          type: DataTypes.DATE,
          allowNull: true,
        },
        batchNumber: {
          type: DataTypes.STRING,
          allowNull: true,
        },
        sendingAuthorization: {
          type: DataTypes.DATE,
          defaultValue: null,
        },
        comment: {
          type: DataTypes.STRING,
          defaultValue: "",
        },
        cdlComment: {
          type: DataTypes.TEXT,
          defaultValue: "",
        },
        materialId: {
          type: DataTypes.INTEGER,
          allowNull: false,
          references: {
            model: "materials",
            key: "id",
          },
        },
        centerId: {
          type: DataTypes.INTEGER,
          references: {
            model: "centers",
            key: "id",
          },
        },
        shipmentId: {
          type: DataTypes.INTEGER,
          references: {
            model: "shipments",
            key: "id",
          },
        },
      },
      {
        tableName: "productions",
        underscored: true,
        timestamps: false,
      }
    ),
    associate: (models) => {
      // One production belongs to one material
      models.Production.belongsTo(models.Material, {
        foreignKey: "materialId",
        targetKey: "id",
      });
      // One production belongs to one center
      models.Production.belongsTo(models.Center, {
        foreignKey: "centerId",
        targetKey: "id",
      });
      // One production has one shipment
      models.Production.belongsTo(models.Shipment, {
        foreignKey: "shipmentId",
        targetKey: "id",
      });
      // One production belongs to one or many protocols
      models.Production.belongsToMany(models.Protocol, {
        through: "production_protocols",
        foreignKey: "production_id",
        otherKey: "protocol_id",
      });
    },
  };

  return Production;
};
