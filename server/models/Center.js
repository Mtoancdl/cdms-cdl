module.exports = (sequelize, DataTypes) => {
  let Center = {
    definition: sequelize.define(
      "Center",
      {
        id: {
          type: DataTypes.INTEGER,
          autoIncrement: true,
          primaryKey: true,
        },
        centerNumber: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        address: {
          type: DataTypes.STRING,
        },
        hospital: {
          type: DataTypes.STRING,
        },
        ward: {
          type: DataTypes.STRING,
        },
        building: {
          type: DataTypes.STRING,
        },
        street: {
          type: DataTypes.STRING,
        },
        floor: {
          type: DataTypes.STRING,
        },
        sampleHospital: {
          type: DataTypes.STRING,
        },
        sampleWard: {
          type: DataTypes.STRING,
        },
        sampleBuilding: {
          type: DataTypes.STRING,
        },
        sampleStreet: {
          type: DataTypes.STRING,
        },
        sampleFloor: {
          type: DataTypes.STRING,
        },
        zipcode: {
          type: DataTypes.STRING,
        },
        city: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        country: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        status: {
          type: DataTypes.STRING,
        },
        // The contact person
        contactName: {
          type: DataTypes.STRING,
        },
        contactEmail: {
          type: DataTypes.STRING,
        },
        contactPhone: {
          type: DataTypes.STRING,
        },
        officePhone: {
          type: DataTypes.STRING,
        },
        studyId: {
          type: DataTypes.INTEGER,
          allowNull: false,
          references: {
            model: "studies",
            key: "id",
          },
        },
      },
      {
        tableName: "centers",
        underscored: true,
        timestamps: false,
      }
    ),
    associate: (models) => {
      // One center has many productions
      models.Center.hasMany(models.Production, {
        foreignKey: "centerId",
        sourceKey: "id",
      }),
        // One center belongs to a study
        models.Center.belongsTo(models.Study, {
          foreignKey: "studyId",
          targetKey: "id",
        }),
        // One center has many orders
        models.Center.hasMany(models.Order, {
          foreignKey: "centerId",
          sourceKey: "id",
        }),
        // One center has employees
        models.Center.hasMany(models.User, {
          foreignKey: "centerId",
          as: "employees",
          sourceKey: "id",
        });
      // a center has many monitors
      models.Center.belongsToMany(models.User, {
        through: "MonitorCenter",
        as: "monitors",
        foreignKey: "centerId",
        otherKey: "userId",
      });
      // One center can have many protocols
      models.Center.belongsToMany(models.Protocol, {
        through: "center_protocols",
        foreignKey: "center_id",
        otherKey: "protocol_id",
      });
      // One center can have many sample shipments
      models.Center.hasMany(models.SampleShipment, {
        foreignKey: "centerId",
        sourceKey: "id",
      });
    },
  };
  return Center;
};
