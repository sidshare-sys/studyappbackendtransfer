// const { Sequelize } = require("sequelize");

// const sequelize = new Sequelize("customstudy", "root", "", {
//   host: "localhost",
//   dialect: "mysql",
// });

// sequelize.authenticate()
//   .then(() => console.log("✅ DB Connected"))
//   .catch(err => console.error("❌ DB Error:", err));

// module.exports = sequelize;

require("dotenv").config(); // Add this line to load .env variables
const { Sequelize } = require("sequelize");

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST,
    dialect: process.env.DB_DIALECT || "mysql",
  }
);

sequelize
  .authenticate()
  .then(() => console.log("✅ DB Connected"))
  .catch((err) => console.error("❌ DB Error:", err));

module.exports = sequelize;
