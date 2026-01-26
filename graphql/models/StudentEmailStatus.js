const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class StudentEmailStatus extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // Define association here
      StudentEmailStatus.belongsTo(models.User, {
        foreignKey: 'userId',
        as: 'user'
      });
    }

    /**
     * Check if a specific email type has been sent to the user
     * @param {number} userId - The user ID
     * @param {string} emailType - The email type (welcome, schedule, material, applink)
     * @returns {Promise<boolean>} - True if email has been sent
     */
    static async hasEmailBeenSent(userId, emailType) {
      try {
        const record = await this.findOne({
          where: { userId }
        });

        if (!record) {
          return false;
        }

        switch (emailType) {
          case 'welcome':
            return record.welcomeEmailSent;
          case 'schedule':
            return record.scheduleEmailSent;
          case 'schedule2':
            return record.schedule2EmailSent;
          case 'material':
            return record.materialEmailSent;
          case 'applink':
            return record.applinkEmailSent;
          case 'apology':
            return record.apologyEmailSent;
          case 'round1_failed':
            return record.round1FailedEmailSent;
          case 'round2_selected':
            return record.round2SelectedEmailSent;
          case 'stage3_instructions':
            return record.stage3InstructionsEmailSent;
          case 'happy_new_year':
            return record.happyNewYearEmailSent;
          case 'republic_day':
            return record.republicDayEmailSent;
          default:
            return false;
        }
      } catch (error) {
        console.error('Error checking email status:', error);
        return false;
      }
    }

    /**
     * Mark an email type as sent for a user
     * @param {number} userId - The user ID
     * @param {string} emailType - The email type (welcome, schedule, material, applink)
     * @returns {Promise<boolean>} - True if successfully marked
     */
    static async markEmailAsSent(userId, emailType) {
      try {
        const now = new Date();
        const updateData = {};

        switch (emailType) {
          case 'welcome':
            updateData.welcomeEmailSent = true;
            updateData.welcomeEmailSentAt = now;
            break;
          case 'schedule':
            updateData.scheduleEmailSent = true;
            updateData.scheduleEmailSentAt = now;
            break;
          case 'schedule2':
            updateData.schedule2EmailSent = true;
            updateData.schedule2EmailSentAt = now;
            break;
          case 'material':
            updateData.materialEmailSent = true;
            updateData.materialEmailSentAt = now;
            break;
          case 'applink':
            updateData.applinkEmailSent = true;
            updateData.applinkEmailSentAt = now;
            break;
          case 'apology':
            updateData.apologyEmailSent = true;
            updateData.apologyEmailSentAt = now;
            break;
          case 'round1_failed':
            updateData.round1FailedEmailSent = true;
            updateData.round1FailedEmailSentAt = now;
            break;
          case 'round2_selected':
            updateData.round2SelectedEmailSent = true;
            updateData.round2SelectedEmailSentAt = now;
            break;
          case 'stage3_instructions':
            updateData.stage3InstructionsEmailSent = true;
            updateData.stage3InstructionsEmailSentAt = now;
            break;
          case 'happy_new_year':
            updateData.happyNewYearEmailSent = true;
            updateData.happyNewYearEmailSentAt = now;
            break;
          case 'republic_day':
            updateData.republicDayEmailSent = true;
            updateData.republicDayEmailSentAt = now;
            break;
          default:
            return false;
        }

        // Use upsert to create or update the record
        const [record, created] = await this.upsert({
          userId,
          ...updateData
        });

        return true;
      } catch (error) {
        console.error('Error marking email as sent:', error);
        return false;
      }
    }

    /**
     * Get email status for a user
     * @param {number} userId - The user ID
     * @returns {Promise<Object|null>} - Email status object or null
     */
    static async getEmailStatus(userId) {
      try {
        return await this.findOne({
          where: { userId }
        });
      } catch (error) {
        console.error('Error getting email status:', error);
        return null;
      }
    }

    /**
     * Get all email statuses with user information
     * @param {Object} options - Query options
     * @returns {Promise<Array>} - Array of email status records with user info
     */
    static async getAllEmailStatuses(options = {}) {
      try {
        return await this.findAll({
          include: [{
            model: sequelize.models.User,
            as: 'user',
            attributes: ['id', 'fullname', 'email', 'class', 'country']
          }],
          ...options
        });
      } catch (error) {
        console.error('Error getting all email statuses:', error);
        return [];
      }
    }
  }

  StudentEmailStatus.init({
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      unique: true,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    welcomeEmailSent: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      allowNull: false
    },
    welcomeEmailSentAt: {
      type: DataTypes.DATE,
      allowNull: true
    },
    scheduleEmailSent: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      allowNull: false
    },
    scheduleEmailSentAt: {
      type: DataTypes.DATE,
      allowNull: true
    },
    schedule2EmailSent: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      allowNull: false
    },
    schedule2EmailSentAt: {
      type: DataTypes.DATE,
      allowNull: true
    },
    materialEmailSent: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      allowNull: false
    },
    materialEmailSentAt: {
      type: DataTypes.DATE,
      allowNull: true
    },
    applinkEmailSent: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      allowNull: false
    },
    applinkEmailSentAt: {
      type: DataTypes.DATE,
      allowNull: true
    }
    ,
    apologyEmailSent: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      allowNull: false
    },
    apologyEmailSentAt: {
      type: DataTypes.DATE,
      allowNull: true
    }
    ,
    round1FailedEmailSent: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      allowNull: false
    },
    round1FailedEmailSentAt: {
      type: DataTypes.DATE,
      allowNull: true
    },
    round2SelectedEmailSent: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      allowNull: false
    },
    round2SelectedEmailSentAt: {
      type: DataTypes.DATE,
      allowNull: true
    },
    stage3InstructionsEmailSent: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      allowNull: false
    },
    stage3InstructionsEmailSentAt: {
      type: DataTypes.DATE,
      allowNull: true
    },
    happyNewYearEmailSent: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      allowNull: false
    },
    happyNewYearEmailSentAt: {
      type: DataTypes.DATE,
      allowNull: true
    },
    republicDayEmailSent: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      allowNull: false
    },
    republicDayEmailSentAt: {
      type: DataTypes.DATE,
      allowNull: true
    }
  }, {
    sequelize,
    modelName: 'StudentEmailStatus',
    tableName: 'student_email_status',
    timestamps: true
  });

  return StudentEmailStatus;
};
