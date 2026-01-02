const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class UserFCMToken extends Model {
    static associate(models) {
      UserFCMToken.belongsTo(models.User, {
        foreignKey: "user_id",
        as: "user",
      });
    }
  }

  UserFCMToken.init(
    {
      user_id: { 
        type: DataTypes.INTEGER, 
        allowNull: false,
        field: 'user_id'
      },
      fcm_token: { 
        type: DataTypes.STRING(255), 
        allowNull: false,
        unique: true,
        field: 'fcm_token'
      },
      platform: { 
        type: DataTypes.ENUM('android', 'ios'), 
        allowNull: false 
      },
      device_info: { 
        type: DataTypes.TEXT, 
        allowNull: true,
        field: 'device_info'
      },
      is_active: { 
        type: DataTypes.BOOLEAN, 
        defaultValue: true,
        field: 'is_active'
      },
    },
    {
      sequelize,
      modelName: "UserFCMToken",
      tableName: "user_fcm_tokens",
      timestamps: true,
      createdAt: "created_at",
      updatedAt: "updated_at",
    }
  );

  return UserFCMToken;
};