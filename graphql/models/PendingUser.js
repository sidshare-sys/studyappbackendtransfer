
const { DataTypes } = require("sequelize");
const sequelize = require("./index");

const PendingUser = sequelize.define("PendingUser", {
  fullname: DataTypes.STRING,
  email: DataTypes.STRING,
  mobile: DataTypes.STRING,
  password: DataTypes.STRING,
  dob: DataTypes.STRING,
  gender: DataTypes.STRING,
  class: DataTypes.STRING,
  emailOtp: DataTypes.STRING,
  mobileOtp: DataTypes.STRING,
  isVerified: { type: DataTypes.BOOLEAN, defaultValue: false },
});

module.exports = PendingUser;
