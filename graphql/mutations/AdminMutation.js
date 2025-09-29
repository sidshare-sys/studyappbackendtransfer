const { GraphQLObjectType, GraphQLString } = require("graphql");

const { Admin } = require("../models");
const { comparePassword, generateToken } = require("../../utils/auth");
const LoginResponseType = new GraphQLObjectType({
  name: "LoginResponseAdmin",
  fields: {
    token: { type: GraphQLString },
    username: { type: GraphQLString },
  },
});

const AdminLogin = {
  type: LoginResponseType,  
  args: {
    username: { type: GraphQLString },
    password: { type: GraphQLString },
  },
  async resolve(_, { username, password }) {
    const admin = await Admin.findOne({ where: { username } });
    if (!admin) throw new Error("Admin not found");

    const isValid = await comparePassword(password, admin.password);
    if (!isValid) throw new Error("Invalid credentials");

    const token = generateToken({ id: admin.id, role: "admin" });

    return {
      token,
      username: admin.username,
    };
  },
};

module.exports = { AdminLogin };
