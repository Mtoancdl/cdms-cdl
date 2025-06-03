module.exports = (sequelize, DataTypes) => {
  let Visit = {
    definition: sequelize.define(
      "Visit",
      {
        id: {
          type: DataTypes.INTEGER,
          autoIncrement: true,
          primaryKey: true,
        },
        name: {
          type: DataTypes.STRING,
          allowNull: false,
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
        tableName: "visits",
        underscored: true,
        timestamps: false,
      }
    ),
    associate: (models) => {
      // A visit belongs to a study
      models.Visit.belongsTo(models.Study, {
        foreignKey: "studyId",
      });

       // A visit belongs to many analyses
       models.Visit.belongsToMany(models.Analysis, {
        through: "AnalysisVisits",
        as: "analyses",
        foreignKey: "visitId",
        otherKey: "analysisId",
      });
    },
  };
  return Visit;
};