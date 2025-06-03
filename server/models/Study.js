module.exports = (sequelize, DataTypes) => {
  let Study = {
    definition: sequelize.define(
      "Study",
      {
        id: {
          type: DataTypes.INTEGER,
          autoIncrement: true,
          primaryKey: true,
        },
        cdlStudyCode: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        sponsorStudyCode: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        status: {
          type: DataTypes.ENUM,
          values: ["active", "planned", "completed", "cancelled"],
          allowNull: false,
        },
        sponsorId: {
          type: DataTypes.INTEGER,
          allowNull: false,
          references: {
            model: "sponsors",
            key: "id",
          },
        },
        hasExports: {
          type: DataTypes.BOOLEAN,
          defaultValue: false,
          allowNull: false,
        },
        exportPath: {
          type: DataTypes.STRING,
          allowNull: true,
        },
      },
      {
        tableName: "studies",
        underscored: true,
        timestamps: false,
      }
    ),
    associate: (models) => {
      // One study belongs to a sponsor
      models.Study.belongsTo(models.Sponsor, {
        foreignKey: "sponsorId",
        targetKey: "id",
        as: "sponsor",
      }),
        // One study has many centers
        models.Study.hasMany(models.Center, {
          foreignKey: "studyId",
          sourceKey: "id",
        });
      // One study has many materials
      models.Study.hasMany(models.Material, {
        foreignKey: "studyId",
        sourceKey: "id",
      });
      // One study has many sponsor employees
      models.Study.belongsToMany(models.User, {
        through: 'sponsor_studies',
        foreignKey: 'studyId',
        otherKey: 'userId',
        as: 'sponsors'
      });
      // One study can be associated with many employees (VELA)
      models.Study.belongsToMany(models.User, {
        through: 'employee_studies',
        foreignKey: 'studyId',
        otherKey: 'userId',
        as: 'employees'
      });
      // One study has many protocols
      models.Study.hasMany(models.Protocol, {
        foreignKey: "studyId",
        sourceKey: "id",
        as: "protocols",
      });
      // One study has many analyses
      models.Study.hasMany(models.Analysis, {
        foreignKey: "studyId",
        sourceKey: "id",
        as: "analyses",
      });
    },
  };

  return Study;
};