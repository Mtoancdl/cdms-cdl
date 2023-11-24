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
        name: {
          type: DataTypes.STRING,
        },
        status: {
          type: DataTypes.STRING,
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
        foreignKey: 'sponsor',
        targetKey: 'name'
      }),
      models.Study.hasMany(models.Center, {
        foreignKey: 'study',
        sourceKey: 'name'
      }),
      models.Study.hasMany(models.Kit_Reference, {
        foreignKey: 'study',
        sourceKey: 'name'
      })
    },
  };
  return Study;
};
