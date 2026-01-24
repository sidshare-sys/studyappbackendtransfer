const {
  GraphQLInt,
  GraphQLString,
  GraphQLBoolean,
  GraphQLList,
  GraphQLObjectType,
} = require('graphql');
const { User } = require('../models');
const { Op } = require('sequelize');

// Response type for recipient count
const RecipientCountType = new GraphQLObjectType({
  name: 'RecipientCount',
  fields: () => ({
    count: { type: GraphQLInt },
  }),
});

/**
 * Get count of recipients based on filters
 */
const getRecipientCount = {
  type: RecipientCountType,
  args: {
    country: { type: GraphQLString },
    classLevels: { type: new GraphQLList(GraphQLString) },
    zoneId: { type: GraphQLInt },
    schoolId: { type: GraphQLInt },
    isVerified: { type: GraphQLBoolean },
    isPaid: { type: GraphQLBoolean },
  },
  resolve: async (parent, args, { user }) => {
    try {
      // Check if user is admin
      if (!user || !user.isAdmin) {
        throw new Error('Unauthorized: Admin access required');
      }

      const { country, classLevels, zoneId, schoolId, isVerified, isPaid } = args;

      // Build where conditions
      let whereConditions = {};

      // Filter by country
      if (country) {
        whereConditions.country = country;
      }

      // Filter by class levels
      if (classLevels && classLevels.length > 0) {
        whereConditions.class = { [Op.in]: classLevels };
      }

      // Filter by zone
      if (zoneId !== undefined && zoneId !== null) {
        whereConditions.zoneId = zoneId;
      }

      // Filter by school
      if (schoolId !== undefined && schoolId !== null) {
        whereConditions.schoolId = schoolId;
      }

      // Filter by verification status
      if (isVerified !== undefined) {
        if (isVerified === true) {
          // Only verified users (true)
          whereConditions.isVerified = true;
        } else if (isVerified === false) {
          // Unverified users (false OR null)
          whereConditions.isVerified = { [Op.or]: [false, null] };
        }
      }

      // Filter by payment status
      if (isPaid !== undefined) {
        if (isPaid === true) {
          // Only paid users (true)
          whereConditions.isPaid = true;
        } else if (isPaid === false) {
          // Unpaid users (false OR null)
          whereConditions.isPaid = { [Op.or]: [false, null] };
        }
      }

      // Count users matching the criteria
      const count = await User.count({
        where: whereConditions,
      });

      console.log(`📊 Recipient count query: ${count} users match criteria`, whereConditions);

      return { count };
    } catch (error) {
      console.error('Get recipient count error:', error);
      throw error;
    }
  },
};

module.exports = {
  getRecipientCount,
  RecipientCountType,
};
