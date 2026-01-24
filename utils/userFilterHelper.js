const { User, Country, ExamPackage } = require('../graphql/models');
const { Op } = require('sequelize');

/**
 * Filter users based on criteria
 * @param {Object} criteria - Filter criteria
 * @returns {Promise<Array>} - Array of user IDs
 */
async function filterUsers(criteria) {
  try {
    console.log('\n🔍 FILTER USERS FUNCTION - START');
    console.log('   Input criteria:', JSON.stringify(criteria, null, 2));
    
    if (!criteria || typeof criteria !== 'object') {
      console.log('❌ Invalid criteria - not an object');
      return [];
    }

    let whereConditions = {};
    let includeConditions = [];

    // Filter by country_ids - NOTE: Users table has 'country' as string, not country_id
    // This filter is not supported unless you have a Country lookup table
    // For now, we'll skip country_ids and recommend using 'country' string instead
    if (criteria.country_ids && criteria.country_ids.length > 0) {
      console.log('   ⚠️ WARNING: country_ids filter is not supported');
      console.log('   The users table stores country as a string, not an ID');
      console.log('   Please use "country" (string) instead of "country_ids" (array)');
      console.log('   Skipping country_ids filter...');
    }

    // Filter by country (string format - THIS IS THE CORRECT WAY)
    if (criteria.country) {
      whereConditions.country = criteria.country;
      console.log('   ✓ Filter: country =', criteria.country);
    }

    // Filter by class level
    if (criteria.class_levels && criteria.class_levels.length > 0) {
      whereConditions.class = { [Op.in]: criteria.class_levels };
      console.log('   ✓ Filter: class_levels =', criteria.class_levels);
    }

    // Filter by zone
    if (criteria.zone_id !== undefined && criteria.zone_id !== null) {
      whereConditions.zoneId = criteria.zone_id;
      console.log('   ✓ Filter: zone_id =', criteria.zone_id);
    }

    // Filter by school
    if (criteria.school_id !== undefined && criteria.school_id !== null) {
      whereConditions.schoolId = criteria.school_id;
      console.log('   ✓ Filter: school_id =', criteria.school_id);
    }

    // Filter by exam package
    if (criteria.exam_package_ids && criteria.exam_package_ids.length > 0) {
      whereConditions.exam_package_id = { [Op.in]: criteria.exam_package_ids };
      console.log('   ✓ Filter: exam_package_ids =', criteria.exam_package_ids);
    }

    // Filter by registration date range
    if (criteria.registration_date_from || criteria.registration_date_to) {
      let dateCondition = {};
      if (criteria.registration_date_from) {
        dateCondition[Op.gte] = new Date(criteria.registration_date_from);
        console.log('   ✓ Filter: registration_date_from =', criteria.registration_date_from);
      }
      if (criteria.registration_date_to) {
        dateCondition[Op.lte] = new Date(criteria.registration_date_to);
        console.log('   ✓ Filter: registration_date_to =', criteria.registration_date_to);
      }
      whereConditions.createdAt = dateCondition;
    }

    // Filter by verification status
    if (criteria.is_verified !== undefined) {
      if (criteria.is_verified === true) {
        // Only verified users (true)
        whereConditions.isVerified = true;
        console.log('   ✓ Filter: is_verified = true (only verified)');
      } else if (criteria.is_verified === false) {
        // Unverified users (false OR null)
        whereConditions.isVerified = { [Op.or]: [false, null] };
        console.log('   ✓ Filter: is_verified = false (false OR null)');
      }
    }

    // Filter by payment status
    if (criteria.is_paid !== undefined) {
      if (criteria.is_paid === true) {
        // Only paid users (true)
        whereConditions.isPaid = true;
        console.log('   ✓ Filter: is_paid = true (only paid)');
      } else if (criteria.is_paid === false) {
        // Unpaid users (false OR null)
        whereConditions.isPaid = { [Op.or]: [false, null] };
        console.log('   ✓ Filter: is_paid = false (false OR null)');
      }
    }

    // Filter by active status
    if (criteria.is_active !== undefined) {
      whereConditions.isActive = criteria.is_active;
      console.log('   ✓ Filter: is_active =', criteria.is_active);
    }

    console.log('\n   Final WHERE conditions:', JSON.stringify(whereConditions, null, 2));
    console.log('   Querying database...');

    // Get filtered users
    const users = await User.findAll({
      where: whereConditions,
      include: includeConditions,
      attributes: ['id', 'fullname', 'email', 'country', 'class', 'zoneId', 'schoolId', 'isVerified', 'isPaid'],
    });

    console.log('   ✅ Query returned', users.length, 'users');
    
    if (users.length > 0) {
      console.log('   Users found:');
      users.forEach(u => {
        console.log(`     - ID: ${u.id}, Name: ${u.fullname}, Email: ${u.email}`);
        console.log(`       Country: ${u.country}, Class: ${u.class}, Zone: ${u.zoneId}, School: ${u.schoolId}`);
        console.log(`       Verified: ${u.isVerified}, Paid: ${u.isPaid}`);
      });
    } else {
      console.log('   ⚠️ No users match the criteria');
    }

    const userIds = users.map(user => user.id);
    console.log('   Returning user IDs:', userIds);
    console.log('🔍 FILTER USERS FUNCTION - END\n');
    
    return userIds;
  } catch (error) {
    console.error('❌ Error filtering users:', error.message);
    console.error('   Stack:', error.stack);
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