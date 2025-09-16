const {
  GraphQLObjectType,
  GraphQLNonNull,
  GraphQLString,
  GraphQLInt,
  GraphQLBoolean,
  GraphQLList,
} = require("graphql");
const UserType = require("../types/UserType");
const { User } = require("../models");
const { Op } = require("sequelize");


const getAllUsers = {
  type: new GraphQLObjectType({
    name: "UserListResponse",
    fields: {
      users: { type: new GraphQLList(UserType) },
      totalCount: { type: GraphQLInt },
      page: { type: GraphQLInt },
      limit: { type: GraphQLInt },
      success: { type: GraphQLBoolean },
      message: { type: GraphQLString },
    },
  }),
  args: {
    page: { type: GraphQLInt },
    limit: { type: GraphQLInt },
    search: { type: GraphQLString },
  },
  async resolve(_, { page = 1, limit = 10, search = "" }) {
    try {
      const where = {};
    if (search) {
        where.fullname = { [Op.like]: `%${search}%` };
            }


      const offset = (page - 1) * limit;
      const { rows, count } = await User.findAndCountAll({
        where,
        offset,
        limit,
        order: [["createdAt", "DESC"]],
      });

      return {
        users: rows,
        totalCount: count,
        page,
        limit,
        success: true,
        message: "Users fetched successfully",
      };
    } catch (err) {
      return {
        users: [],
        totalCount: 0,
        page,
        limit,
        success: false,
        message: err.message,
      };
    }
  },
};

module.exports = { getAllUsers};