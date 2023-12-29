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
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        address: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        city: {
          type: DataTypes.STRING,
        },
        country: {
          type: DataTypes.STRING,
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
        contactAddress: {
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
        through: "MonitorCenter", // this is the join table
        as: "monitors",
        foreignKey: "centerId",
        otherKey: "userId",
      });
    },
  };
  return Center;
};
