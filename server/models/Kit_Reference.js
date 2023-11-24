// a study has many kit_references
// a kit belongs to a kit_reference
// a kit_reference belongs to a study
// a kit_reference has many kits

module.exports = (sequelize, DataTypes) => {
    let Kit_Reference = {
        definition: sequelize.define(
            "Kit_Reference",
            {
            id: {
                type: DataTypes.INTEGER,
                autoIncrement: true,
                primaryKey: true,
            },
            name: {
                type: DataTypes.STRING,
            },
            protocol: {
                type: DataTypes.STRING,
            },
            },
            {
            tableName: "kit_references",
            underscored: true,
            timestamps: false,
            }
        ),
        associate: (models) => {
            models.Kit_Reference.hasMany(models.Kit, {
            foreignKey: "kit",
            sourceKey: "id",
            });
            models.Kit_Reference.belongsTo(models.Study, {
            foreignKey: "study",
            targetKey: "name",
            });
        },
    };
    return Kit_Reference;
}