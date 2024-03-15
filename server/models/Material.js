module.exports = (sequelize, DataTypes) => {
  let Material = {
    definition: sequelize.define(
      "Material",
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
        type: {
          type: DataTypes.ENUM("material", "supply", "reagent", "document"),
          allowNull: false,
        },
        status: {
          type: DataTypes.STRING,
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
        tableName: "materials",
        underscored: true,
        timestamps: false,
      }
    ),
    associate: (models) => {
      // One material belongs to one study
      models.Material.belongsTo(models.Study, {
        foreignKey: "studyId",
        targetKey: "id",
      });
      // One material has many productions
      models.Material.hasMany(models.Production, {
        foreignKey: "materialId",
        sourceKey: "id",
      });
      // One material has many supplies
      models.Material.hasMany(models.Supply, {
        foreignKey: "materialId",
        sourceKey: "id",
      });
      // one material has many aors
      models.Material.hasMany(models.AOR, {
        foreignKey: "materialId",
      });
      // One material can belong to many protocols
      models.Material.belongsToMany(models.Protocol, {
        through: "material_protocols",
        foreignKey: "material_id",
        otherKey: "protocol_id",
      });
    },
  };

  return Material;
};
