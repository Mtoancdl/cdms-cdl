module.exports = (sequelize, DataTypes) => {
  let Patient = {
    definition: sequelize.define(
      "Patient",
      {
        id: {
          type: DataTypes.INTEGER,
          autoIncrement: true,
          primaryKey: true,
        },
        number: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        centerId: {
          type: DataTypes.INTEGER,
          allowNull: false,
          references: {
            model: "centers",
            key: "id",
          },
        },
      },
      {
        tableName: "patients",
        underscored: true,
        timestamps: false,
      }
    ),
    associate: (models) => {
      // A patient belongs to a center
      models.Patient.belongsTo(models.Center, {
        foreignKey: "centerId",
        targetKey: "id",  
      });
    },
  };

  return Patient;
};
