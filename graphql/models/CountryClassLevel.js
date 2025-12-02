const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class CountryClassLevel extends Model {
    static associate(models) {
      CountryClassLevel.belongsTo(models.Country, {
        foreignKey: "countryId",
        as: "country",
      });
    }
  }

  CountryClassLevel.init(
    {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      countryId: { type: DataTypes.INTEGER, allowNull: false },
      value: { type: DataTypes.INTEGER, allowNull: false, validate: { min: 1, max: 12 } },
      title: { type: DataTypes.STRING, allowNull: false },
      isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    },
    {
      sequelize,
      modelName: "CountryClassLevel",
      tableName: "country_class_levels",
      timestamps: true,
      indexes: [{ unique: true, fields: ["countryId", "value"], name: "uniq_country_value" }],
    }
  );

  return CountryClassLevel;
};

