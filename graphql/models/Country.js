const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class Country extends Model {
    static associate(models) {}
  }

  Country.init(
    {
      name: { type: DataTypes.STRING, allowNull: false },
      code: { type: DataTypes.STRING(2), allowNull: false, unique: true },
      price: { type: DataTypes.FLOAT, allowNull: false, defaultValue: 0 },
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
