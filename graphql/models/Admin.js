const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class Admin extends Model {
    static associate(models) {
       Admin.hasMany(models.Referral, {
        foreignKey: "ref_userid",
        as: "referrals",
        onDelete: "CASCADE",
      });
    }
  }

  Admin.init(
    {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
      username: { type: DataTypes.STRING, unique: true, allowNull: false },
      password: { type: DataTypes.STRING, allowNull: false },
      role: { 
        type: DataTypes.ENUM('superadmin', 'admin'), 
        allowNull: false, 
        defaultValue: 'admin' 
      },
      privileges: { 
        type: DataTypes.JSON, 
        allowNull: true, 
        defaultValue: [] 
      },
      lastLoginAt: { type: DataTypes.DATE, allowNull: true },
    },
    {
      sequelize,
      modelName: "Admin",
      tableName: "Admins",
      timestamps: true,
    }
  );

  return Admin;
};
