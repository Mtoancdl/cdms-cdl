module.exports = (sequelize, DataTypes) => {
  let Order = {
    definition: sequelize.define(
      "Order",
      {
        id: {
          type: DataTypes.INTEGER,
          autoIncrement: true,
          primaryKey: true,
        },
        orderNumber: {
          type: DataTypes.STRING,
          allowNull: true,
        },
        // 'placed', 'cancelled', 'confirmed', 'sent', 'delivered', 'received', 'half shipped half delivered', 'half shipped', 'half delivered', 'lost'
        status: {
          type: DataTypes.STRING,
          allowNull: false,
          defaultValue: "placed",
        },
        // date of the order from the center
        orderDate: {
          type: DataTypes.DATE,
          allowNull: false,
        },
        // date of the confirmation of the order by CDL or the sponsor
        confirmationDate: {
          type: DataTypes.DATE,
          allowNull: true,
          validate: {
            isConfirmed(value) {
              if (value && !this.confirmedById) {
                throw new Error(
                  "Order must be confirmed by a user if a confirmation date is provided"
                );
              }
            },
          },
        },
        shippingAddress: {
          type: DataTypes.STRING,
          allowNull: false,
          defaultValue: "",
        },
        // the user who placed the order
        UserId: {
          type: DataTypes.INTEGER,
          references: {
            model: "users",
            key: "id",
          },
          allowNull: false,
        },
        // the user who confirmed the order
        confirmedById: {
          type: DataTypes.INTEGER,
          references: {
            model: "users",
            key: "id",
          },
          allowNull: true,
        },
        hospital: {
          type: DataTypes.STRING,
          allowNull: false,
          defaultValue: "",
        },
        ward: {
          type: DataTypes.STRING,
          allowNull: true,
        },
        building: {
          type: DataTypes.STRING,
          allowNull: true,
        },
        street: {
          type: DataTypes.STRING,
          allowNull: false,
          defaultValue: "",
        },
        floor: {
          type: DataTypes.STRING,
          allowNull: true,
        },
        zipcode: {
          type: DataTypes.STRING,
          allowNull: false,
          defaultValue: "",
        },
        contactPhone: {
          type: DataTypes.STRING,
          allowNull: true,
        },
        contactEmail: {
          type: DataTypes.STRING,
          allowNull: true,
        },
        contactName: {
          type: DataTypes.STRING,
          allowNull: true,
        },
        comment: {
          type: DataTypes.STRING,
          defaultValue: "",
        },
        centerId: {
          type: DataTypes.INTEGER,
          allowNull: false,
          references: {
            model: "centers",
            key: "id",
          },
        },
        totalQuantity: {
          type: DataTypes.INTEGER,
          defaultValue: 0,
        },
        isFirstSupply: {
          type: DataTypes.BOOLEAN,
          defaultValue: false,
        },
        isDemokit: {
          type: DataTypes.BOOLEAN,
          defaultValue: false,
        },
        cdlComment: {
          type: DataTypes.STRING,
          defaultValue: "",
        },
      },
      {
        tableName: "orders",
        underscored: true,
        timestamps: false,
      }
    ),
    associate: (models) => {
      // One order belongs to a center
      models.Order.belongsTo(models.Center, {
        foreignKey: "centerId",
        targetKey: "id",
      });
      // One order has one or many shipments
      models.Order.belongsToMany(models.Shipment, {
        through: "OrderShipments", // this is the join table
        foreignKey: "orderId",
        otherKey: "shipmentId",
        as: "shipments",
      });
      // One order has one or many supplies
      models.Order.hasMany(models.Supply, {
        foreignKey: "orderId",
        sourceKey: "id",
        onDelete: "CASCADE",
      });
      // One order is placed by one user
      models.Order.belongsTo(models.User, {
        foreignKey: "UserId",
        as: "placedBy",
      });

      // One order is confirmed by one user
      models.Order.belongsTo(models.User, {
        foreignKey: "confirmedById",
        as: "confirmedBy",
      });
    },
  };

  return Order;
};
