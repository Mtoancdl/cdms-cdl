module.exports = (sequelize, DataTypes) => {
    let AOR = {
      definition: sequelize.define(
        "AOR",
        {
          id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
          },
          shipmentId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
              model: "shipments",
              key: "id",
            },
          },
            materialId: {
                type: DataTypes.INTEGER,
                allowNull: false,
                references: {
                model: "materials",
                key: "id",
                },
            },
            quantityReceived: {
                type: DataTypes.INTEGER,
                allowNull: false,
            },
            materialConform: {
                type: DataTypes.BOOLEAN,
                allowNull: false,
            },
            comment: {
                type: DataTypes.STRING,
            },  
        },  
        {
          tableName: "aors",
          underscored: true,
          timestamps: false,
        }
        ),              
        associate: (models) => {
            models.AOR.belongsTo(models.Shipment, {
                foreignKey: "shipmentId",
            });
            models.AOR.belongsTo(models.Material, {
                foreignKey: "materialId",
            });
        },
    };
    return AOR;
}