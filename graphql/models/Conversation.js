const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Conversation = sequelize.define('Conversation', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    studentId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      comment: 'Links to Users model (the student who started it)',
    },
    adminId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      comment: 'Links to Admins model (the admin assigned/responding)',
    },
    status: {
      type: DataTypes.ENUM('OPEN', 'IN_PROGRESS', 'CLOSED', 'PENDING_STUDENT'),
      allowNull: false,
      defaultValue: 'OPEN',
      comment: 'Current status of the conversation',
    },
    subject: {
      type: DataTypes.STRING(255),
      allowNull: true,
      comment: 'A brief title for the admin side (e.g., "Payment issue - Order #123")',
    },
    lastMessageAt: {
      type: DataTypes.DATE,
      allowNull: true,
      comment: 'For sorting the admin-side chat list',
    },
    priority: {
      type: DataTypes.ENUM('LOW', 'MEDIUM', 'HIGH', 'URGENT'),
      allowNull: false,
      defaultValue: 'MEDIUM',
      comment: 'Priority level for admin triage',
    },
    closedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      comment: 'Timestamp when the conversation was closed (for auto-deletion after 24 hours)',
    },
  }, {
    tableName: 'conversations',
    timestamps: true,
    indexes: [
      {
        fields: ['studentId'],
      },
      {
        fields: ['adminId'],
      },
      {
        fields: ['status'],
      },
      {
        fields: ['lastMessageAt'],
      },
      {
        fields: ['priority'],
      },
    ],
  });

  // Define associations
  Conversation.associate = (models) => {
    // A conversation belongs to a student (User)
    Conversation.belongsTo(models.User, {
      foreignKey: 'studentId',
      as: 'student',
    });

    // A conversation belongs to an admin (Admin)
    Conversation.belongsTo(models.Admin, {
      foreignKey: 'adminId',
      as: 'admin',
    });

    // A conversation has many messages
    Conversation.hasMany(models.Message, {
      foreignKey: 'conversationId',
      as: 'messages',
    });
  };

  return Conversation;
};