const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class Referral extends Model {
    static associate(models) {
      Referral.belongsTo(models.Admin, {
        foreignKey: "ref_userid",
        as: "referrer",
        onDelete: "CASCADE",
      });
      
    }
  }

  Referral.init(
    {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      code: {
        type: DataTypes.STRING(50),
        allowNull: false,
        unique: true,
      },
      ref_userid: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      discount_type: {
        type: DataTypes.ENUM("partial", "full"),
        allowNull: false,
        defaultValue: "partial",
      },
      discount_value: {
        type: DataTypes.DECIMAL(5, 2),
        defaultValue: 0.0,
      },
      isActive: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
    },
    {
      sequelize,
      modelName: "Referral",
      tableName: "referrals",
      timestamps: true,
      createdAt: "createdAt",
      updatedAt: "updatedAt",
    }
  );

  return Referral;
};
