module.exports = (sequelize, DataTypes) => {
  let Center = {
    definition: sequelize.define(
      "Center",
      {
        id: {
          type: DataTypes.INTEGER,
          autoIncrement: true,
          primaryKey: true,
        },
        centerNumber: {
          type: DataTypes.INTEGER,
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
        contactName: {
          type: DataTypes.STRING,
        },
        contactEmail: {
          type: DataTypes.STRING,
        },
        contactAddress: {
          type: DataTypes.STRING,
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
        tableName: "centers",
        underscored: true,
        timestamps: false,
      }
    ),
      associate: (models) => {
      models.Center.hasMany(models.Production, {
        foreignKey: 'centerId', 
        sourceKey: 'id' 
      }),
      models.Center.belongsTo(models.Study, {
        foreignKey: 'studyId',
        targetKey: 'id' 
      }),
      models.Center.hasMany(models.Order, {
        foreignKey: 'centerId', 
        sourceKey: 'id' 
      }),
      models.Center.hasOne(models.User, {
        foreignKey: 'centerId', 
        sourceKey: 'id' 
      })
    },
  };
  return Center;
};
