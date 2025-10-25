const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Message = sequelize.define('Message', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    conversationId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      comment: 'Links to the Conversations model',
    },
    senderType: {
      type: DataTypes.ENUM('STUDENT', 'ADMIN'),
      allowNull: false,
      comment: 'Type of sender (STUDENT or ADMIN)',
    },
    senderId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      comment: 'Can be studentId or adminId (depending on senderType)',
    },
    messageText: {
      type: DataTypes.TEXT,
      allowNull: false,
      comment: 'The content of the message',
    },
    sentAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
      comment: 'Timestamp of the message',
    },
    isRead: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
      comment: 'Tracks if the recipient has seen it',
    },
    messageType: {
      type: DataTypes.ENUM('TEXT', 'IMAGE', 'FILE', 'SYSTEM'),
      allowNull: false,
      defaultValue: 'TEXT',
      comment: 'Type of message content',
    },
    attachmentUrl: {
      type: DataTypes.STRING(500),
      allowNull: true,
      comment: 'URL for file or image attachments',
    },
  }, {
    tableName: 'messages',
    timestamps: true,
    indexes: [
      {
        fields: ['conversationId'],
      },
      {
        fields: ['senderType', 'senderId'],
      },
      {
        fields: ['sentAt'],
      },
      {
        fields: ['isRead'],
      },
    ],
  });

  // Define associations
  Message.associate = (models) => {
    // A message belongs to a conversation
    Message.belongsTo(models.Conversation, {
      foreignKey: 'conversationId',
      as: 'conversation',
    });

    // A message belongs to a user (when senderType is STUDENT)
    Message.belongsTo(models.User, {
      foreignKey: 'senderId',
      as: 'studentSender',
      constraints: false,
      scope: {
        senderType: 'STUDENT',
      },
    });

    // A message belongs to an admin (when senderType is ADMIN)
    Message.belongsTo(models.Admin, {
      foreignKey: 'senderId',
      as: 'adminSender',
      constraints: false,
      scope: {
        senderType: 'ADMIN',
      },
    });
  };

  return Message;
};