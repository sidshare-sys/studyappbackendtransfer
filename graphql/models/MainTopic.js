const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class MainTopic extends Model {
    static associate(models) {
      MainTopic.belongsTo(models.Subject, {
        foreignKey: "subject_id",
        as: "subject",
      });
      
      MainTopic.hasMany(models.SubTopic, {
        foreignKey: "main_topic_id",
        as: "subTopics",
        onDelete: "CASCADE",
      });
    }
  }

  MainTopic.init(
    {
      subject_id: { type: DataTypes.INTEGER, allowNull: false },
      title: { type: DataTypes.STRING, allowNull: false },
      content: { type: DataTypes.TEXT('long'), allowNull: true },
      position: { type: DataTypes.INTEGER, defaultValue: 0 },
    },
    {
      sequelize,
      modelName: "MainTopic",
      tableName: "main_topics",
      timestamps: true,
      createdAt: "created_at",
      updatedAt: "updated_at",
    }
  );

  return MainTopic;
};