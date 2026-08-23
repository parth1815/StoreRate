const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

// A single "users" table serves all three roles (admin, normal user, store owner).
// This keeps a single login system, as required by the spec.
const User = sequelize.define(
  'User',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    name: {
      type: DataTypes.STRING(60),
      allowNull: false,
      validate: {
        len: {
          args: [20, 60],
          msg: 'Name must be between 20 and 60 characters',
        },
      },
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      validate: { isEmail: true },
    },
    password: {
      type: DataTypes.STRING,
      allowNull: false, // stored as bcrypt hash
    },
    address: {
      type: DataTypes.STRING(400),
      allowNull: false,
      validate: {
        len: { args: [0, 400], msg: 'Address must be at most 400 characters' },
      },
    },
    role: {
      type: DataTypes.ENUM('ADMIN', 'NORMAL_USER', 'STORE_OWNER'),
      allowNull: false,
      defaultValue: 'NORMAL_USER',
    },
  },
  {
    tableName: 'users',
    timestamps: true,
  }
);

module.exports = User;
