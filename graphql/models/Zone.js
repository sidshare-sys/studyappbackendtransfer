const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class Zone extends Model {
    static associate(models) {
      Zone.belongsTo(models.Country, {
        foreignKey: "countryId",
        as: "country",
      });
      Zone.hasMany(models.School, {
        foreignKey: "zoneId",
        as: "schools",
        onDelete: "CASCADE",
      });
    }
  }

  Zone.init(
    {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      countryId: { type: DataTypes.INTEGER, allowNull: false },
      zoneNumber: { type: DataTypes.INTEGER, allowNull: false },
      name: { type: DataTypes.STRING, allowNull: false },
      description: { type: DataTypes.TEXT, allowNull: true },
      isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    },
    {
      sequelize,
      modelName: "Zone",
      tableName: "zones",
      timestamps: true,
    }
  );

  return Zone;
};
