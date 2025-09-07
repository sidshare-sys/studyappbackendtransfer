const Sequelize = require("sequelize");
const sequelize = require("../../config/conection");

const Payment = require("./Payment")(sequelize, Sequelize.DataTypes);
const Admin = require("./Admin")(sequelize, Sequelize.DataTypes);
const Country = require("./Country")(sequelize, Sequelize.DataTypes);
const User = require("./User")(sequelize, Sequelize.DataTypes);
const ExamPackage = require("./ExamPackage")(sequelize, Sequelize.DataTypes);
const ExamPackageCountry=require("./ExamPackageCountry")(sequelize, Sequelize.DataTypes);
const db = {
  Payment,
  Admin,
  Country,
  User,
  sequelize,
  Sequelize,
  ExamPackage,
  ExamPackageCountry
};


Object.keys(db).forEach((modelName) => {
  if (db[modelName].associate) {
    db[modelName].associate(db);
  }
});

module.exports = db;
