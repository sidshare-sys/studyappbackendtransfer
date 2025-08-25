const { DataTypes } = require("sequelize");
const sequelize = require("./index");

const Country = sequelize.define("Country", {
  name: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  code: {
    type: DataTypes.STRING(2),
    allowNull: false,
    unique: true,
  },
});

module.exports = Country;