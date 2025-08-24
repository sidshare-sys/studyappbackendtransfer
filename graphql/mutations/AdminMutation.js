const { GraphQLString } = require("graphql");
const Admin = require("../models/Admin");
const { comparePassword, generateToken } = require("../../utils/auth");
const AdminType = require("../types/AdminType");

const AdminLogin = {
  type: GraphQLString,  // will return JWT token
  args: {
    username: { type: GraphQLString },
    password: { type: GraphQLString },
  },
  async resolve(_, { username, password }) {
    const admin = await Admin.findOne({ where: { username } });
    if (!admin) throw new Error("Admin not found");

    const isValid = await comparePassword(password, admin.password);
    if (!isValid) throw new Error("Invalid credentials");

    return generateToken({ id: admin.id, role: "admin" });
  },
};

module.exports = { AdminLogin };
