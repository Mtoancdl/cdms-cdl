module.exports = (sequelize, DataTypes) => {
  let User = {
    definition: sequelize.define(
      "User",
      {
        id: {
          type: DataTypes.INTEGER,
          autoIncrement: true,
          primaryKey: true,
        },
        name: {
          type: DataTypes.STRING,
          allownull: false,
          validate: {
            not: /[\d!@#$%^&*(),.?":{}|<>]/g, // don't accept digits and special characters
          },
        },
        firstname: {
          type: DataTypes.STRING,
          allownull: false,
          validate: {
            not: /[\d!@#$%^&*(),.?":{}|<>]/g, 
          },
        },
        email: {
          type: DataTypes.STRING,
          allownull: false,
          validate: {
            isEmail: true, // check for valid email addresses
          },
        },
        password: {
          type: DataTypes.STRING,
          allownull: false,
        },
        // a user can have different roles (admin, manager, employee, monitor)
        role: {
          type: DataTypes.STRING,
          allownull: false,
        },
        // a user belongs to an organization ( CDL, Sponsor or Center)
        organization: {
          type: DataTypes.ENUM("CDL", "Sponsor", "Center"),
          allownull: false,
        },
        phoneNumber: {
          type: DataTypes.STRING,
          allownull: true,
        },
        centerId: {
          type: DataTypes.INTEGER,
          allowNull: true,
          references: {
            model: "centers",
            key: "id",
          },
        },
        sponsorId: {
          type: DataTypes.INTEGER,
          allowNull: true,
          references: {
            model: "sponsors",
            key: "id",
          },
        },
        status: {
          type: DataTypes.ENUM("active", "inactive"),
          defaultValue: "active",
          allowNull: false,
        },
      },
      {
        tableName: "users",
        underscored: true,
        timestamps: false,
      }
    ),
    associate: (models) => {
      models.User.hasOne(models.Token, {
        onDelete: "CASCADE",
        onUpdate: "CASCADE",
      });
      // a user can have many orders
      models.User.hasMany(models.Order, {
        onDelete: "CASCADE",
        onUpdate: "CASCADE",
      });
      // a sponsor employee belongs to a sponsor
      models.User.belongsTo(models.Sponsor, {
        foreignKey: "sponsorId",
        as: "sponsor",
      });
      // an employee works in a center
      models.User.belongsTo(models.Center, {
        foreignKey: "centerId",
        as: "center",
      });
      // a monitor can have many centers
      models.User.belongsToMany(models.Center, {
        through: "MonitorCenter", // this is the join table
        as: "centerMonitors",
        foreignKey: "userId",
        otherKey: "centerId",
      });
      // a user can ship many shipments
      models.User.hasMany(models.Shipment, {
        foreignKey: "shippedById",
        as: "shippedShipments",
      });
      // a user can receive many shipments
      models.User.hasMany(models.Shipment, {
        foreignKey: "receivedById",
        as: "receivedShipments",
      });
      // a user can create many sample shipments
      models.User.hasMany(models.SampleShipment, {
        foreignKey: "userId",
        as: "createdSampleShipments",
      });
      // a user can confirm many sample shipments
      models.User.hasMany(models.SampleShipmentOrder, {
        foreignKey: "confirmedById",
        as: "confirmedSampleShipments",
      });
      // a user can receive many sample shipments
      models.User.hasMany(models.SampleShipmentOrder, {
        foreignKey: "receivedById",
        as: "receivedSampleShipments",
      });
      // A sponsor user can be associated with many studies
      models.User.belongsToMany(models.Study, {
        through: "sponsor_studies",
        foreignKey: "userId",
        otherKey: "studyId",
        as: "sponsorStudies",
      });
      // An employee can be associated with many studies (VELA)
      models.User.belongsToMany(models.Study, {
        through: "employee_studies",
        foreignKey: "userId",
        otherKey: "studyId",
        as: "employeeStudies",
      });
    },
  };
  return User;
};
