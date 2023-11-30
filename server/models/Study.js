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
        },
        sponsorStudyCode: {
          type: DataTypes.STRING,
        },
        status: {
          type: DataTypes.STRING,
        },
        sponsorId: {
          type: DataTypes.INTEGER,
          references: {
            model: 'sponsors', 
            key: 'id'
          }
        },
      },
      {
        tableName: "studies",
        underscored: true,
        timestamps: false,
      }
      ),
      associate: (models) => {
      models.Study.belongsTo(models.Sponsor, {
        foreignKey: 'sponsorId', 
        targetKey: 'id' 
      }),
      models.Study.hasMany(models.Center, {
        foreignKey: 'studyId', 
        sourceKey: 'id' 
      })
      models.Study.hasMany(models.StudyMaterial, {
        foreignKey: 'studyId', 
        sourceKey: 'id' 
      })
    },
  };
    
  return Study;
};
