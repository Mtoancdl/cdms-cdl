module.exports = (sequelize, DataTypes) => {
  let User = {
    definition: sequelize.define(
      "User",
      {
        id: {
          type: DataTypes.INTEGER,
          autoIncrement: true,
          primaryKey: true,
        },
        name: {
          type: DataTypes.STRING,
        },
        surname: {
          type: DataTypes.STRING,
        },
        email: {
          type: DataTypes.STRING,
        },
        password: {
          type: DataTypes.STRING,
        },
        role: {
          type: DataTypes.STRING,
        },
      },
      {
        tableName: "users",
        underscored: true,
        timestamps: false,
      }
    ),
    associate: (models) => {
      models.User.hasOne(models.Token, {
        onDelete: "CASCADE",
        onUpdate: "CASCADE",
      });
    },
  };
  return User;
};
