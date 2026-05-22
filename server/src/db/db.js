import { Sequelize, DataTypes } from 'sequelize';
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import { seedProducts } from './seedData.js';
import { UserJSON, ProductJSON, OrderJSON, OrderItemJSON } from './jsonDb.js';

dotenv.config();

const DB_HOST = process.env.DB_HOST || 'localhost';
const DB_PORT = process.env.DB_PORT || '3306';
const DB_USER = process.env.DB_USER || 'root';
const DB_PASS = process.env.DB_PASS || '';
const DB_NAME = process.env.DB_NAME || 'ecommerce_db';

let sequelize = null;
let isFallback = false;

// Models holder
let User, Product, Order, OrderItem;

const initializeMySQL = async () => {
  try {
    // 1. Try to connect to MySQL to auto-create database if not exists
    const connection = await mysql.createConnection({
      host: DB_HOST,
      port: Number(DB_PORT),
      user: DB_USER,
      password: DB_PASS,
    });

    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\`;`);
    await connection.end();

    // 2. Initialize Sequelize
    sequelize = new Sequelize(DB_NAME, DB_USER, DB_PASS, {
      host: DB_HOST,
      port: Number(DB_PORT),
      dialect: 'mysql',
      logging: false,
      define: {
        timestamps: true,
      },
    });

    // 3. Define Sequelize Schemas
    User = sequelize.define('User', {
      name: { type: DataTypes.STRING, allowNull: false },
      email: { type: DataTypes.STRING, allowNull: false, unique: true },
      password: { type: DataTypes.STRING, allowNull: false },
      role: { type: DataTypes.ENUM('user', 'admin'), defaultValue: 'user' },
    });

    Product = sequelize.define('Product', {
      name: { type: DataTypes.STRING, allowNull: false },
      description: { type: DataTypes.TEXT, allowNull: false },
      price: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
      image: { type: DataTypes.STRING, allowNull: false },
      category: { type: DataTypes.STRING, allowNull: false },
      stock: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      rating: { type: DataTypes.DECIMAL(3, 1), defaultValue: 4.5 },
    });

    Order = sequelize.define('Order', {
      total: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
      status: {
        type: DataTypes.ENUM('Placed', 'Processing', 'Shipped', 'Out for Delivery', 'Delivered', 'Cancelled'),
        defaultValue: 'Placed'
      },
      shippingAddress: { type: DataTypes.TEXT, allowNull: false },
      paymentMethod: { type: DataTypes.STRING, defaultValue: 'Credit Card' },
    });

    OrderItem = sequelize.define('OrderItem', {
      quantity: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1 },
      price: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    });

    // Associations
    User.hasMany(Order, { foreignKey: 'userId', onDelete: 'CASCADE' });
    Order.belongsTo(User, { foreignKey: 'userId' });

    Order.hasMany(OrderItem, { foreignKey: 'orderId', as: 'items', onDelete: 'CASCADE' });
    OrderItem.belongsTo(Order, { foreignKey: 'orderId' });

    Product.hasMany(OrderItem, { foreignKey: 'productId' });
    OrderItem.belongsTo(Product, { foreignKey: 'productId', as: 'product' });

    console.log('✅ Successfully connected to MySQL database on port ' + DB_PORT);
  } catch (error) {
    console.warn('⚠️ MySQL connection failed: ', error.message);
    console.warn('🔄 Falling back to the local resilient JSON file database...');
    isFallback = true;
    setupFallbackModels();
  }
};

const setupFallbackModels = () => {
  // Wrap JSON Model interface to match essential Sequelize-like methods
  User = UserJSON;
  Product = ProductJSON;
  
  // Custom wrappers for relational structures
  Order = {
    ...OrderJSON,
    async create(data) {
      const order = await OrderJSON.create(data);
      return order;
    },
    async findAll(options = {}) {
      const orders = await OrderJSON.findAll(options);
      // For each order, fetch items and products
      const enrichedOrders = [];
      for (const order of orders) {
        const items = await OrderItem.findAll({ where: { orderId: order.id } });
        enrichedOrders.push({ ...order, items });
      }
      // Sort by latest order first
      return enrichedOrders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    },
    async findByPk(id) {
      const order = await OrderJSON.findByPk(id);
      if (!order) return null;
      const items = await OrderItem.findAll({ where: { orderId: order.id } });
      return { ...order, items };
    }
  };

  OrderItem = {
    ...OrderItemJSON,
    async findAll(options = {}) {
      const items = await OrderItemJSON.findAll(options);
      // Enrich with product data
      const enrichedItems = [];
      for (const item of items) {
        const product = await ProductJSON.findByPk(item.productId);
        enrichedItems.push({ ...item, product });
      }
      return enrichedItems;
    }
  };
};

// Seeding Function
const seedDatabase = async () => {
  try {
    if (!isFallback) {
      // Sync Tables
      await sequelize.sync();

      // Seed Products if table is empty
      const count = await Product.count();
      if (count === 0) {
        await Product.bulkCreate(seedProducts);
        console.log('🌱 Seeded MySQL catalog with premium products.');
      }

      // Seed Default Users if none exist
      const userCount = await User.count();
      if (userCount === 0) {
        const hashedPassword = await bcrypt.hash('password123', 10);
        await User.bulkCreate([
          { name: 'Store Owner', email: 'admin@ecommerce.com', password: hashedPassword, role: 'admin' },
          { name: 'Kishore R', email: 'user@ecommerce.com', password: hashedPassword, role: 'user' },
        ]);
        console.log('🌱 Seeded MySQL standard users (admin@ecommerce.com / user@ecommerce.com) with password: password123');
      }
    } else {
      // Fallback JSON Seeding
      const products = await ProductJSON.findAll();
      if (products.length === 0) {
        for (const prod of seedProducts) {
          await ProductJSON.create(prod);
        }
        console.log('🌱 Seeded local JSON catalog with premium products.');
      }

      const users = await UserJSON.findAll();
      if (users.length === 0) {
        const hashedPassword = await bcrypt.hash('password123', 10);
        await UserJSON.create({ name: 'Store Owner', email: 'admin@ecommerce.com', password: hashedPassword, role: 'admin' });
        await UserJSON.create({ name: 'Kishore R', email: 'user@ecommerce.com', password: hashedPassword, role: 'user' });
        console.log('🌱 Seeded local JSON standard users (admin@ecommerce.com / user@ecommerce.com) with password: password123');
      }
    }
  } catch (error) {
    console.error('❌ Error during database seeding:', error);
  }
};

const syncDb = async () => {
  await initializeMySQL();
  await seedDatabase();
};

export {
  syncDb,
  sequelize,
  isFallback,
  User,
  Product,
  Order,
  OrderItem,
};
