const { DataTypes } = require("sequelize");
const sequelize = require("./index");

const User = sequelize.define("User", {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },

  fullname: {
    type: DataTypes.STRING,
    allowNull: false,
  },

  email: {
    type: DataTypes.STRING,
    unique: true,
    allowNull: false, 
    validate: {
      isEmail: true, 
    },
  },

  mobile: {
    type: DataTypes.STRING,
    unique: true,
    allowNull: false,
    validate: {
      isNumeric: true, 
      len: [10, 15],   
    },
  },

  password: {
    type: DataTypes.STRING,
    allowNull: false,
  },

  dob: {
    type: DataTypes.DATEONLY, 
    allowNull: false,
  },

  gender: {
    type: DataTypes.ENUM("male", "female", "other"),
    allowNull: false,
  },

  class: {
    type: DataTypes.STRING, 
    allowNull: false,
  },
    otp: DataTypes.STRING, 
  isVerified: { type: DataTypes.BOOLEAN, defaultValue: false }

}, {
  timestamps: true, 
});

module.exports = User;
