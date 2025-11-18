'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Core and requested country zones (one representative IANA zone per country)
    const zones = [
      { name: 'Etc/UTC', label: 'UTC' },

      // Oceania
      { name: 'Australia/Sydney', label: 'Australia (AET)' },
      { name: 'Pacific/Auckland', label: 'New Zealand' },

      // Europe
      { name: 'Europe/Vienna', label: 'Austria' },
      { name: 'Europe/Brussels', label: 'Belgium' },
      { name: 'Europe/Copenhagen', label: 'Denmark' },
      { name: 'Europe/Helsinki', label: 'Finland' },
      { name: 'Europe/Paris', label: 'France' },
      { name: 'Europe/Berlin', label: 'Germany (CET)' },
      { name: 'Europe/Rome', label: 'Italy' },
      { name: 'Europe/Amsterdam', label: 'Netherlands' },
      { name: 'Europe/Oslo', label: 'Norway' },
      { name: 'Europe/Warsaw', label: 'Poland' },
      { name: 'Europe/Lisbon', label: 'Portugal' },
      { name: 'Europe/Moscow', label: 'Russia' },
      { name: 'Europe/Madrid', label: 'Spain' },
      { name: 'Europe/Stockholm', label: 'Sweden' },
      { name: 'Europe/Zurich', label: 'Switzerland' },
      { name: 'Europe/Istanbul', label: 'Turkey' },
      { name: 'Europe/London', label: 'United Kingdom' },

      // Middle East
      { name: 'Asia/Bahrain', label: 'Bahrain' },
      { name: 'Asia/Kuwait', label: 'Kuwait' },
      { name: 'Asia/Qatar', label: 'Qatar' },
      { name: 'Asia/Riyadh', label: 'Saudi Arabia' },
      { name: 'Asia/Dubai', label: 'United Arab Emirates' },
      { name: 'Asia/Muscat', label: 'Oman' },

      // South Asia
      { name: 'Asia/Dhaka', label: 'Bangladesh' },
      { name: 'Asia/Kolkata', label: 'India' },
      { name: 'Asia/Kathmandu', label: 'Nepal' },
      { name: 'Asia/Colombo', label: 'Sri Lanka' },

      // Southeast Asia
      { name: 'Asia/Jakarta', label: 'Indonesia (WIB)' },
      { name: 'Asia/Kuala_Lumpur', label: 'Malaysia' },
      { name: 'Asia/Manila', label: 'Philippines' },
      { name: 'Asia/Singapore', label: 'Singapore' },
      { name: 'Asia/Bangkok', label: 'Thailand' },
      { name: 'Asia/Ho_Chi_Minh', label: 'Vietnam' },

      // East Asia
      { name: 'Asia/Shanghai', label: 'China' },
      { name: 'Asia/Tokyo', label: 'Japan' },
      { name: 'Asia/Seoul', label: 'South Korea' },

      // Africa
      { name: 'Africa/Addis_Ababa', label: 'Ethiopia' },
      { name: 'Africa/Accra', label: 'Ghana' },
      { name: 'Africa/Nairobi', label: 'Kenya' },
      { name: 'Africa/Casablanca', label: 'Morocco' },
      { name: 'Africa/Lagos', label: 'Nigeria' },
      { name: 'Africa/Johannesburg', label: 'South Africa' },
      { name: 'Africa/Dar_es_Salaam', label: 'Tanzania' },
      { name: 'Africa/Kampala', label: 'Uganda' },
      { name: 'Africa/Lusaka', label: 'Zambia' },

      // Americas
      { name: 'America/Sao_Paulo', label: 'Brazil' },
      { name: 'America/Toronto', label: 'Canada (ET)' },
      { name: 'America/Mexico_City', label: 'Mexico' },
      { name: 'America/New_York', label: 'United States (ET)' },
      { name: 'America/Los_Angeles', label: 'United States (PT)' },
    ];

    // Prevent duplicate inserts if some zones already exist
    try {
      const [existing] = await queryInterface.sequelize.query('SELECT name FROM timezones');
      const existingSet = new Set(existing.map(r => r.name));
      const toInsert = zones.filter(z => !existingSet.has(z.name));
      if (toInsert.length > 0) {
        await queryInterface.bulkInsert('timezones', toInsert.map(z => ({
          name: z.name,
          label: z.label,
          createdAt: new Date(),
          updatedAt: new Date(),
        })), {});
      }
    } catch (e) {
      // Fallback: try to insert all if select fails
      await queryInterface.bulkInsert('timezones', zones.map(z => ({
        name: z.name,
        label: z.label,
        createdAt: new Date(),
        updatedAt: new Date(),
      })), {});
    }
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('timezones', null, {});
  }
};