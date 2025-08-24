const { Sequelize } = require("sequelize");

const sequelize = new Sequelize("customstudy", "root", "", {
  host: "localhost",
  dialect: "mysql",
});

sequelize.authenticate()
  .then(() => console.log("✅ DB Connected"))
  .catch(err => console.error("❌ DB Error:", err));

module.exports = sequelize;
