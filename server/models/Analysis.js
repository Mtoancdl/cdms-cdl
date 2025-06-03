module.exports = (sequelize, DataTypes) => {
  let Analysis = {
    definition: sequelize.define(
      "Analysis",
      {
        id: {
          type: DataTypes.INTEGER,
          autoIncrement: true,
          primaryKey: true,
        },
        studyId: {
          type: DataTypes.INTEGER,
          allowNull: false,
          references: {
            model: "studies",
            key: "id",
          },
        },
        name: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        description: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        isPrimary: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: true, // Default to "Primary"
        },
        temperatureId: {
          type: DataTypes.INTEGER,
          allowNull: false,
          references: {
            model: "temperatures",
            key: "id",
          },
        },
      },
      {
        tableName: "analyses",
        underscored: true,
        timestamps: false,
      }
    ),
    associate: (models) => {
      // An analysis belongs to a study
      models.Analysis.belongsTo(models.Study, {
        foreignKey: "studyId",
      });
        // An analysis has many visits
        models.Analysis.belongsToMany(models.Visit, {
          through: "AnalysisVisits",
          as: "visits",
          foreignKey: "analysisId",
          otherKey: "visitId",
        });
      // An analysis has one shipping temperature
      models.Analysis.belongsTo(models.Temperature, {
        foreignKey: "temperatureId",
        as: "Temperature",
      });
    },
  };
  return Analysis;
};
