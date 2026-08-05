// backend/models.js
const { Sequelize, DataTypes } = require('sequelize');
const path = require('path');

const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: path.join(__dirname, 'database.sqlite'),
  logging: false
});

const PantryItem = sequelize.define('PantryItem', {
  name: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  category: {
    type: DataTypes.STRING,
    defaultValue: 'Outros',
  },
  quantity: {
    type: DataTypes.FLOAT,
    allowNull: false,
    defaultValue: 0,
  },
  unit: {
    type: DataTypes.STRING,
    defaultValue: 'un', // un, kg, l, etc.
  },
  minQuantity: {
    type: DataTypes.FLOAT,
    defaultValue: 1,
  },
  expiryDate: {
    type: DataTypes.DATE,
    allowNull: true,
  },
});

const ShoppingItem = sequelize.define('ShoppingItem', {
  name: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  quantity: {
    type: DataTypes.FLOAT,
    defaultValue: 1,
  },
  bought: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
});

module.exports = { sequelize, PantryItem, ShoppingItem };
