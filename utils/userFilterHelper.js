const { User, Country, ExamPackage } = require('../graphql/models');
const { Op } = require('sequelize');

/**
 * Filter users based on criteria
 * @param {Object} criteria - Filter criteria
 * @returns {Promise<Array>} - Array of user IDs
 */
async function filterUsers(criteria) {
  try {
    if (!criteria || typeof criteria !== 'object') {
      return [];
    }

    let whereConditions = {};
    let includeConditions = [];

    // Filter by country
    if (criteria.country_ids && criteria.country_ids.length > 0) {
      whereConditions.country_id = { [Op.in]: criteria.country_ids };
    }

    // Filter by class level
    if (criteria.class_levels && criteria.class_levels.length > 0) {
      whereConditions.class = { [Op.in]: criteria.class_levels };
    }

    // Filter by exam package
    if (criteria.exam_package_ids && criteria.exam_package_ids.length > 0) {
      whereConditions.exam_package_id = { [Op.in]: criteria.exam_package_ids };
    }

    // Filter by registration date range
    if (criteria.registration_date_from || criteria.registration_date_to) {
      let dateCondition = {};
      if (criteria.registration_date_from) {
        dateCondition[Op.gte] = new Date(criteria.registration_date_from);
      }
      if (criteria.registration_date_to) {
        dateCondition[Op.lte] = new Date(criteria.registration_date_to);
      }
      whereConditions.createdAt = dateCondition;
    }

    // Filter by verification status
    if (criteria.is_verified !== undefined) {
      whereConditions.isVerified = criteria.is_verified;
    }

    // Filter by active status
    if (criteria.is_active !== undefined) {
      whereConditions.isActive = criteria.is_active;
    }

    // Get filtered users
    const users = await User.findAll({
      where: whereConditions,
      include: includeConditions,
      attributes: ['id'],
    });

    return users.map(user => user.id);
  } catch (error) {
    console.error('Error filtering users:', error);
    return [];
  }
}

/**
 * Get available filter options for admin UI
 * @returns {Promise<Object>} - Available filter options
 */
async function getFilterOptions() {
  try {
    const [countries, examPackages] = await Promise.all([
      Country.findAll({
        attributes: ['id', 'name'],
        order: [['name', 'ASC']]
      }),
      ExamPackage.findAll({
        attributes: ['id', 'name'],
        order: [['name', 'ASC']]
      })
    ]);

    // Get available class levels from users
    const classLevels = await User.findAll({
      attributes: ['class'],
      group: ['class'],
      where: {
        class: { [Op.not]: null }
      },
      order: [['class', 'ASC']]
    });

    return {
      countries: countries.map(c => ({ id: c.id, name: c.name })),
      examPackages: examPackages.map(p => ({ id: p.id, name: p.name })),
      classLevels: classLevels.map(c => c.class).filter(Boolean),
    };
  } catch (error) {
    console.error('Error getting filter options:', error);
    return {
      countries: [],
      examPackages: [],
      classLevels: [],
    };
  }
}

module.exports = {
  filterUsers,
  getFilterOptions,
};