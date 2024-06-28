module.exports = (sequelize, DataTypes) => {
  let HttpRequest = {
    definition: sequelize.define(
      "HttpRequest",
      {
        id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
        user: { type: DataTypes.STRING },
        ip: { type: DataTypes.STRING(50) },
        method: { type: DataTypes.STRING(10) },
        url: { type: DataTypes.STRING(2048) },
        datetime: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
      },
      {
        tableName: "http_requests",
        underscored: true,
        timestamps: false,
      }
    ),
  };

  return HttpRequest;
};
