const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class FeeReceipt extends Model {
    static associate(models) {
      FeeReceipt.belongsTo(models.User, { foreignKey: "userId", as: "user" });
    }
  }

  FeeReceipt.init(
    {
      userId: { type: DataTypes.INTEGER, allowNull: false, unique: true },
      receiptNumber: { type: DataTypes.STRING, allowNull: false, unique: true },
      amount: { type: DataTypes.FLOAT, allowNull: false },
      currency: { type: DataTypes.STRING, allowNull: false },
      paymentMode: { type: DataTypes.STRING, allowNull: false },
      transactionDetails: { type: DataTypes.TEXT, allowNull: true },
      examPackageName: { type: DataTypes.STRING, allowNull: true },
      receiptPdfPath: { type: DataTypes.STRING, allowNull: true },
      generatedAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    },
    {
      sequelize,
      modelName: "FeeReceipt",
      tableName: "FeeReceipts",
      timestamps: true,
    }
  );

  return FeeReceipt;
};
