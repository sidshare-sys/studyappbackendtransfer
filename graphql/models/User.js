const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class User extends Model {
    static associate(models) {
      User.hasMany(models.Payment, { foreignKey: "userId" });
      User.hasMany(models.EmailTracking, { 
        foreignKey: "userId",
        as: "emailTrackings"
      });
      User.hasMany(models.Referral, {
        foreignKey: "ref_userid",
        as: "referrals",
        onDelete: "CASCADE",
      });
      User.belongsTo(models.Zone, {
        foreignKey: "zoneId",
        as: "zone",
      });
      User.belongsTo(models.School, {
        foreignKey: "schoolId",
        as: "school",
      });
      User.hasOne(models.FeeReceipt, { foreignKey: "userId", as: "feeReceipt" });
      User.hasMany(models.UserFCMToken, {
        foreignKey: "user_id",
        as: "fcmTokens",
        onDelete: "CASCADE",
      });
      User.hasMany(models.InboxMessageRecipient, {
        foreignKey: "user_id",
        as: "inboxMessages",
        onDelete: "CASCADE",
      });
    }
  }

  User.init(
    {
      fullname: { type: DataTypes.STRING, allowNull: false },
      email: {
        type: DataTypes.STRING,
        unique: true,
        allowNull: false,
        validate: { isEmail: true },
      },
      mobile: {
        type: DataTypes.STRING,
        allowNull: true,
        validate: { isNumeric: true, len: [10, 15] },
      },
      password: { type: DataTypes.STRING, allowNull: false },
      dob: { type: DataTypes.DATEONLY, allowNull: true },
      gender: {
        type: DataTypes.ENUM("male", "female", "other"),
        allowNull: true,
      },
      class: { type: DataTypes.STRING, allowNull: false },
      isOnlineExam:{
        type: DataTypes.BOOLEAN,
         allowNull: false,
      defaultValue: false,
      },
      country: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: "India",
      },
      otp: { type: DataTypes.STRING },
      isVerified: { type: DataTypes.BOOLEAN, defaultValue: false },
      isPaid: { type: DataTypes.BOOLEAN, defaultValue: false },
      referralCode: {
        type: DataTypes.STRING(50),
        allowNull: true,
        
      },
      receiptNumber: { type: DataTypes.STRING, allowNull: true },
      zoneId: { type: DataTypes.INTEGER, allowNull: true },
      schoolId: { type: DataTypes.INTEGER, allowNull: true },
      lastLoginAt: { type: DataTypes.DATE, allowNull: true },
    },
    {
      sequelize,
      modelName: "User",
      tableName: "users",
      timestamps: true,
    }
  );

  return User;
};
