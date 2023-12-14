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
          allowNull: false,
        },
        address: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        city: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        country: {
          type: DataTypes.STRING,
          allowNull: false,
        },
      },
      {
        tableName: "sponsors",
        underscored: true,
        timestamps: false,
      }
      ),
      associate: (models) => {
        // One sponsor has many studies
      models.Sponsor.hasMany(models.Study, {
        foreignKey: "sponsorId",
        sourceKey: "id",
      });
      // One sponsor has many employees
      models.Sponsor.hasMany(models.User, {
        foreignKey: 'sponsorId', 
        as: 'users'
      });
    },
  };
    
  return Sponsor;
};
