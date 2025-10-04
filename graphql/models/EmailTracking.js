const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class EmailTracking extends Model {
    static associate(models) {
      // Define association with User model
      EmailTracking.belongsTo(models.User, { 
        foreignKey: "userId",
        as: "user"
      });
    }

    // Instance method to check if email was sent successfully
    isSent() {
      return this.status === 'sent';
    }

    // Instance method to check if email failed
    isFailed() {
      return this.status === 'failed';
    }

    // Static method to check if user already received specific email type
    static async hasUserReceivedEmail(userId, emailType) {
      const existingEmail = await this.findOne({
        where: {
          userId,
          emailType,
          status: 'sent'
        }
      });
      return !!existingEmail;
    }

    // Static method to get user's email history
    static async getUserEmailHistory(userId, limit = 10) {
      return await this.findAll({
        where: { userId },
        order: [['sentAt', 'DESC']],
        limit,
        include: [{
          model: sequelize.models.User,
          as: 'user',
          attributes: ['id', 'fullname', 'email']
        }]
      });
    }

    // Static method to get email statistics
    static async getEmailStats(emailType = null, dateFrom = null, dateTo = null) {
      const whereClause = {};
      
      if (emailType) {
        whereClause.emailType = emailType;
      }
      
      if (dateFrom && dateTo) {
        whereClause.sentAt = {
          [sequelize.Sequelize.Op.between]: [dateFrom, dateTo]
        };
      }

      const stats = await this.findAll({
        where: whereClause,
        attributes: [
          'status',
          [sequelize.fn('COUNT', sequelize.col('id')), 'count']
        ],
        group: ['status'],
        raw: true
      });

      return stats.reduce((acc, stat) => {
        acc[stat.status] = parseInt(stat.count);
        return acc;
      }, { sent: 0, failed: 0, pending: 0 });
    }
  }

  EmailTracking.init(
    {
      userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: 'users',
          key: 'id'
        }
      },
      email: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
          isEmail: true
        }
      },
      emailType: {
        type: DataTypes.ENUM('welcome', 'notification', 'reminder', 'bulk'),
        allowNull: false,
        defaultValue: 'welcome'
      },
      subject: {
        type: DataTypes.STRING,
        allowNull: false
      },
      status: {
        type: DataTypes.ENUM('sent', 'failed', 'pending'),
        allowNull: false,
        defaultValue: 'sent'
      },
      sentAt: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW
      },
      errorMessage: {
        type: DataTypes.TEXT,
        allowNull: true
      },
      metadata: {
        type: DataTypes.JSON,
        allowNull: true
      }
    },
    {
      sequelize,
      modelName: "EmailTracking",
      tableName: "emailtrackings",
      timestamps: true,
      indexes: [
        {
          fields: ['userId']
        },
        {
          fields: ['email']
        },
        {
          fields: ['emailType']
        },
        {
          fields: ['status']
        },
        {
          fields: ['sentAt']
        },
        {
          fields: ['userId', 'emailType']
        }
      ]
    }
  );

  return EmailTracking;
};