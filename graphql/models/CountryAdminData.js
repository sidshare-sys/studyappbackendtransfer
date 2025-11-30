const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class CountryAdminData extends Model {
    static associate(models) {
      CountryAdminData.belongsTo(models.Country, {
        foreignKey: "countryId",
        as: "country",
      });
    }
  }

  CountryAdminData.init(
    {
      countryId: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        allowNull: false,
        references: { model: "Countries", key: "id" },
      },
      blLabel: { type: DataTypes.STRING, allowNull: true },
      blValue: { type: DataTypes.STRING, allowNull: true },
      tinLabel: { type: DataTypes.STRING, allowNull: true },
      tinValue: { type: DataTypes.STRING, allowNull: true },
      businessIdLabel: { type: DataTypes.STRING, allowNull: true },
      businessIdValue: { type: DataTypes.STRING, allowNull: true },
    },
    {
      sequelize,
      modelName: "CountryAdminData",
      tableName: "country_admin_data",
      timestamps: true,
    }
  );

  return CountryAdminData;
};

