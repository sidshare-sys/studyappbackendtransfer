const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class Payment extends Model {
    static associate(models) {
      
      Payment.belongsTo(models.User, { foreignKey: "userId" });
    }
  }

  Payment.init(
    {
      userId: { type: DataTypes.INTEGER, allowNull: false },
      orderId: { type: DataTypes.STRING, allowNull: false },
      paymentId: { type: DataTypes.STRING },
      amount: { type: DataTypes.INTEGER, allowNull: false },
      currency: { type: DataTypes.STRING, defaultValue: "INR" },
      status: { type: DataTypes.STRING, defaultValue: "created" },
      receipt: { type: DataTypes.STRING },
      signature: { type: DataTypes.STRING },
    },
    {
      sequelize,
      modelName: "Payment",
      tableName: "Payments",
    }
  );

  return Payment;
};
