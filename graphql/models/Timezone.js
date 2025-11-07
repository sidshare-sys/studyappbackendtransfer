module.exports = (sequelize, DataTypes) => {
  const Timezone = sequelize.define(
    'Timezone',
    {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      name: { type: DataTypes.STRING, allowNull: false, unique: true }, // IANA name, e.g. 'Asia/Kolkata'
      label: { type: DataTypes.STRING, allowNull: true },
    },
    {
      tableName: 'timezones',
      timestamps: true,
    }
  );

  return Timezone;
};