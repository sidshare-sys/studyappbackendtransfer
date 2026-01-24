const {
  GraphQLObjectType,
  GraphQLString,
  GraphQLInt,
  GraphQLBoolean,
  GraphQLList,
} = require("graphql");
const UserType = require("../types/UserType");
const { User, Zone, School, FeeReceipt } = require("../models");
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
        where[Op.or] = [
          { fullname: { [Op.like]: `%${search}%` } },
          { email: { [Op.like]: `%${search}%` } },
          { mobile: { [Op.like]: `%${search}%` } }
        ];
      }

      const offset = (page - 1) * limit;
      
      // Optimized query - only fetch required fields
      const { rows, count } = await User.findAndCountAll({
        where,
        attributes: [
          'id',
          'fullname',
          'email',
          'mobile',
          'dob',
          'gender',
          'class',
          'isOnlineExam',
          'country',
          'isVerified',
          'isPaid',
          'receiptNumber',
          'zoneId',
          'schoolId',
          'lastLoginAt',
          'createdAt',
          'updatedAt'
        ],
        include: [
          {
            model: Zone,
            as: 'zone',
            attributes: ['id', 'name'],
            required: false
          },
          {
            model: School,
            as: 'school',
            attributes: ['id', 'name'],
            required: false
          },
          {
            model: FeeReceipt,
            as: 'feeReceipt',
            attributes: ['id', 'receiptNumber', 'amount', 'currency', 'paymentMode', 'generatedAt', 'createdAt'],
            required: false
          }
        ],
        offset,
        limit,
        order: [["createdAt", "DESC"]],
        distinct: true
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

module.exports = { getAllUsers };