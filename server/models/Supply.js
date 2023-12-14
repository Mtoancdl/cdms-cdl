module.exports = (sequelize, DataTypes) => {
    let Supply = {
      definition: sequelize.define(
        "Supply", 
        {
          id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
          },
          materialId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
              model: 'materials', 
              key: 'id'
            }
            },
            quantity: {
                type: DataTypes.INTEGER,
                allowNull: false,
            },
            orderId: {
                type: DataTypes.INTEGER,
                allowNull: false,
                references: {
                  model: 'orders', 
                  key: 'id'
                }
            },
        },
        {
          tableName: "supplies",
          underscored: true,
          timestamps: false,
        }
        ),
        // SUPPLY is the join table between ORDER and MATERIAL
        associate:(models) => {
        //   One supply belongs to one order
        models.Supply.belongsTo(models.Order, {
          foreignKey: 'orderId', 
          targetKey: 'id'
        });
        // One supply belongs to one material
        models.Supply.belongsTo(models.Material, {
          foreignKey: 'materialId', 
          targetKey: 'id'
        });
      },
    };
    
    return Supply;
  };
  