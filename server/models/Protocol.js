module.exports = (sequelize, DataTypes) => {
  let Protocol = {
    definition: sequelize.define(
      "Protocol",
      {
        id: {
          type: DataTypes.INTEGER,
          autoIncrement: true,
          primaryKey: true,
        },
        reference: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        startDate: {
          type: DataTypes.DATE,
          allowNull: false,
        },
        studyId: {
          type: DataTypes.INTEGER,
          allowNull: false,
          references: {
            model: "studies",
            key: "id",
          },
        },
      },
      {
        tableName: "protocols",
        underscored: true,
        timestamps: false,
      }
    ),
    associate: (models) => {
      // One protocol belongs to a study
      models.Protocol.belongsTo(models.Study, {
        foreignKey: "studyId",
        targetKey: "id",
      });
      // A protocol can be applicable to many materials
      models.Protocol.belongsToMany(models.Material, {
        through: "material_protocols",
        foreignKey: "protocol_id",
        otherKey: "material_id",
      });
      // Many-to-many relationship with Center
      models.Protocol.belongsToMany(models.Center, {
        through: "center_protocols",
        foreignKey: "protocol_id",
        otherKey: "center_id",
      });
      // One protocol can have many productions
      models.Protocol.belongsToMany(models.Production, {
        through: "production_protocols",
        foreignKey: "protocol_id",
        otherKey: "production_id",
      });
    },
  };
  return Protocol;
};
