const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class InboxMessageRecipient extends Model {
    static associate(models) {
      InboxMessageRecipient.belongsTo(models.InboxMessage, {
        foreignKey: "message_id",
        as: "message",
      });
      InboxMessageRecipient.belongsTo(models.User, {
        foreignKey: "user_id",
        as: "user",
      });
    }
  }

  InboxMessageRecipient.init(
    {
      message_id: { 
        type: DataTypes.INTEGER, 
        allowNull: false 
      },
      user_id: { 
        type: DataTypes.INTEGER, 
        allowNull: false 
      },
      is_delivered: { 
        type: DataTypes.BOOLEAN, 
        defaultValue: false 
      },
      delivered_at: { 
        type: DataTypes.DATE, 
        allowNull: true 
      },
      is_read: { 
        type: DataTypes.BOOLEAN, 
        defaultValue: false 
      },
      read_at: { 
        type: DataTypes.DATE, 
        allowNull: true 
      },
      is_deleted_by_admin: { 
        type: DataTypes.BOOLEAN, 
        defaultValue: false 
      },
    },
    {
      sequelize,
      modelName: "InboxMessageRecipient",
      tableName: "inbox_message_recipients",
      timestamps: true,
      createdAt: "created_at",
      updatedAt: "updated_at",
    }
  );

  return InboxMessageRecipient;
};