module.exports = (sequelize, DataTypes) => {
  let Sponsor = {
    definition: sequelize.define(
      "Sponsor",
      {
        id: {
          type: DataTypes.INTEGER,
          autoIncrement: true,
          primaryKey: true,
        },
        name: {
          type: DataTypes.STRING,
        },
        address: {
          type: DataTypes.STRING,
        },
        city: {
          type: DataTypes.STRING,
        },
        country: {
          type: DataTypes.STRING,
        },
      },
      {
        tableName: "sponsors",
        underscored: true,
        timestamps: false,
      }
      ),
      associate: (models) => {
      models.Sponsor.hasMany(models.Study, {
        foreignKey: "sponsorId",
        sourceKey: "id",
      });
    },
  };
    
  return Sponsor;
};
