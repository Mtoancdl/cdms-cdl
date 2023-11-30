module.exports = (sequelize, DataTypes) => {
  let StudyMaterial = {
    definition: sequelize.define(
      "StudyMaterial",
      {
        id: {
          type: DataTypes.INTEGER,
          autoIncrement: true,
          primaryKey: true,
        },
        name: {
          type: DataTypes.STRING,
        },
        status: {
          type: DataTypes.STRING,
        },
        protocolNumber: {
          type: DataTypes.STRING,
        },
        stock: {
          type: DataTypes.INTEGER,
        },
        studyId: {
          type: DataTypes.INTEGER,
          references: {
            model: 'studies', 
            key: 'id'
          }
        },
      },
      {
        tableName: "study_materials",
        underscored: true,
        timestamps: false,
      }
      ),
      associate: (models) => {
      models.StudyMaterial.belongsTo(models.Study, {
        foreignKey: 'studyId', 
        targetKey: 'id' 
      });
      models.StudyMaterial.hasMany(models.Production, {
        foreignKey: 'studyMaterialId', 
        sourceKey: 'id' 
      });
    },
  };
  
  return StudyMaterial;
};
