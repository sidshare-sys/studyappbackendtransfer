const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class InboxMessage extends Model {
    static associate(models) {
      InboxMessage.belongsTo(models.Admin, {
        foreignKey: "created_by_admin_id",
        as: "createdByAdmin",
      });
      InboxMessage.hasMany(models.InboxMessageRecipient, {
        foreignKey: "message_id",
        as: "recipients",
        onDelete: "CASCADE",
      });
    }
  }

  InboxMessage.init(
    {
      title: { 
        type: DataTypes.STRING(100), 
        allowNull: false 
      },
      content: { 
        type: DataTypes.TEXT('long'), 
        allowNull: false 
      },
      created_by_admin_id: { 
        type: DataTypes.INTEGER, 
        allowNull: false 
      },
      target_type: { 
        type: DataTypes.ENUM('specific_users', 'all_users', 'filtered_users'), 
        allowNull: false 
      },
      target_criteria: { 
        type: DataTypes.JSON, 
        allowNull: true 
      },
      auto_expire: { 
        type: DataTypes.BOOLEAN, 
        defaultValue: false 
      },
      expire_days: { 
        type: DataTypes.INTEGER, 
        allowNull: true 
      },
      expires_at: { 
        type: DataTypes.DATE, 
        allowNull: true 
      },
      is_deleted: { 
        type: DataTypes.BOOLEAN, 
        defaultValue: false 
      },
    },
    {
      sequelize,
      modelName: "InboxMessage",
      tableName: "inbox_messages",
      timestamps: true,
      createdAt: "created_at",
      updatedAt: "updated_at",
    }
  );

  return InboxMessage;
};