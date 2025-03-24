module.exports = (sequelize, DataTypes) => {
  let File = {
    definition: sequelize.define(
      "File",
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
        size: {
          type: DataTypes.BIGINT,
          allowNull: false,
        },
        mimetype: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        path: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        uploadedBy: {
          type: DataTypes.STRING,
          allowNull: false,
          defaultValue: DataTypes.NOW,
        },
        uploadedAt: {
          type: DataTypes.DATE,
          allowNull: false,
        },
        airwaybill: {
          type: DataTypes.STRING,
          allowNull: true, 
        },
      },
      {
        tableName: "files",
        underscored: true,
        timestamps: false,
      }
    ),
  };
  return File;
};
