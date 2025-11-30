const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class Country extends Model {
    static associate(models) {
      Country.hasOne(models.CountryAdminData, {
        foreignKey: 'countryId',
        as: 'adminData',
        onDelete: 'CASCADE',
      });
    }
  }

  Country.init(
    {
      name: { type: DataTypes.STRING, allowNull: false },
      code: { type: DataTypes.STRING(2), allowNull: false, unique: true },
      price: { type: DataTypes.FLOAT, allowNull: false, defaultValue: 0 },
      currency: { type: DataTypes.JSON, allowNull: true }, // ✅ JSON type
      flag: { type: DataTypes.STRING, allowNull: true },
      isoCode: { type: DataTypes.STRING, allowNull: true },
    },
    {
      sequelize,
      modelName: "Country",
      tableName: "Countries",
      timestamps: true,
    }
  );

  return Country;
};
