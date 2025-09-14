const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class SubTopic extends Model {
    static associate(models) {
      SubTopic.belongsTo(models.MainTopic, {
        foreignKey: "main_topic_id",
        as: "mainTopic",
      });
    }
  }

  SubTopic.init(
    {
      main_topic_id: { type: DataTypes.INTEGER, allowNull: false },
      title: { type: DataTypes.STRING, allowNull: false },
      content: { type: DataTypes.TEXT('long'), allowNull: true },
      position: { type: DataTypes.INTEGER, defaultValue: 0 },
    },
    {
      sequelize,
      modelName: "SubTopic",
      tableName: "sub_topics",
      timestamps: true,
      createdAt: "created_at",
      updatedAt: "updated_at",
    }
  );

  return SubTopic;
};