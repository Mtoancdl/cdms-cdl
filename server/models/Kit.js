module.exports = (sequelize, DataTypes) => {
  let Kit = {
    definition: sequelize.define(
      "Kit",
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
        expired: {
          type: DataTypes.BOOLEAN,
        },
      },
      {
        tableName: "kits",
        underscored: true,
        timestamps: false,
      }
    ),
    associate: (models) => {
      models.Kit.hasMany(models.Production, {
        foreignKey: "kit",
        sourceKey: "name",
      }),
      models.Kit.belongsTo(models.Kits_Reference, {
        foreignKey: "kit_reference",
        targetKey: "name",
      })
    },
  };
  return Kit;
};
