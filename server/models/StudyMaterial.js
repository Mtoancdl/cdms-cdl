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
        type: {
          type: DataTypes.STRING,
        },
        protocol_number: {
          type: DataTypes.STRING,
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
        foreignKey: "study",
        targetKey: "name",
      });
      models.StudyMaterial.hasMany(models.Production, {
        foreignKey: "study_material",
        sourceKey: "name",
      });
    },
  };
  return StudyMaterial;
};
