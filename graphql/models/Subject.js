const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class Subject extends Model {
    static associate(models) {
      Subject.hasMany(models.MainTopic, {
        foreignKey: "subject_id",
        as: "mainTopics",
        onDelete: "CASCADE",
      });
    }
  }

  Subject.init(
    {
      title: { type: DataTypes.STRING, allowNull: false },
      description: { type: DataTypes.TEXT, allowNull: true },
       grade: { 
        type: DataTypes.INTEGER,   
        allowNull: false 
      },
    },
    {
      sequelize,
      modelName: "Subject",
      tableName: "subjects",
      timestamps: true,
      createdAt: "created_at",
      updatedAt: "updated_at",
    }
  );

  return Subject;
};