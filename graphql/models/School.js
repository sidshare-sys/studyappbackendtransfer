const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class School extends Model {
    static associate(models) {
      School.belongsTo(models.Zone, {
        foreignKey: "zoneId",
        as: "zone",
      });
    }
  }

  School.init(
    {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      zoneId: { type: DataTypes.INTEGER, allowNull: false },
      name: { type: DataTypes.STRING, allowNull: false },
      description: { type: DataTypes.TEXT, allowNull: true },
      isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    },
    {
      sequelize,
      modelName: "School",
      tableName: "schools",
      timestamps: true,
    }
  );

  return School;
};
