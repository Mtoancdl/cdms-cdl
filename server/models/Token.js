module.exports = (sequelize, DataTypes) => {
  let Token = {
    definition: sequelize.define(
      "Token",
      {
        tokenRefresh: {
          type: DataTypes.STRING,
          allowNull: false,
        },
      },
      {
        tableName: "token",
        underscored: true,
        timestamps: false,
      }
    ),
    associate: (models) => {
      models.Token.belongsTo(models.User, {
        onDelete: "CASCADE",
        foreignKey: {
          name: "user_id",
          allowNull: false,
        },
      });
    },
  };
  return Token;
};
