const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class ExamPackageCountry extends Model {
    static associate(models) {
      ExamPackageCountry.belongsTo(models.ExamPackage, {
        foreignKey: "examPackageId",
        as: "examPackage",
      });
      ExamPackageCountry.belongsTo(models.Country, {
        foreignKey: "countryId",
        as: "country",
      });
    }
  }

  ExamPackageCountry.init(
    {
      examPackageId: { type: DataTypes.INTEGER, allowNull: false },
      countryId: { type: DataTypes.INTEGER, allowNull: false },
      zoneId: { type: DataTypes.INTEGER, allowNull: true },
      price: { type: DataTypes.FLOAT, allowNull: true }, // override country price
      startDateTime: { type: DataTypes.DATE, allowNull: true },
      endDateTime: { type: DataTypes.DATE, allowNull: true },
      validity: { type: DataTypes.INTEGER, allowNull: true }, // in days
      isActive: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
    },
    {
      sequelize,
      modelName: "ExamPackageCountry",
      tableName: "ExamPackageCountries",
      timestamps: true,
    }
  );

  return ExamPackageCountry;
};
