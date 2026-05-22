import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_FILE_PATH = path.join(__dirname, '..', '..', 'data', 'db.json');

// Ensure data folder exists
const ensureDataDir = () => {
  const dir = path.dirname(DB_FILE_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE_PATH)) {
    fs.writeFileSync(DB_FILE_PATH, JSON.stringify({ users: [], products: [], orders: [], orderItems: [] }, null, 2));
  }
};

class JSONModel {
  constructor(collectionName) {
    this.collectionName = collectionName;
  }

  read() {
    ensureDataDir();
    const data = fs.readFileSync(DB_FILE_PATH, 'utf-8');
    return JSON.parse(data);
  }

  write(data) {
    ensureDataDir();
    fs.writeFileSync(DB_FILE_PATH, JSON.stringify(data, null, 2));
  }

  async findAll(options = {}) {
    const data = this.read();
    let results = data[this.collectionName] || [];

    if (options.where) {
      results = results.filter(item => {
        return Object.entries(options.where).every(([key, value]) => item[key] === value);
      });
    }
    return results;
  }

  async findOne(options = {}) {
    const results = await this.findAll(options);
    return results[0] || null;
  }

  async findByPk(id) {
    const data = this.read();
    const items = data[this.collectionName] || [];
    return items.find(item => item.id === Number(id)) || null;
  }

  async create(record) {
    const data = this.read();
    const items = data[this.collectionName] || [];
    
    const newId = items.reduce((max, item) => item.id > max ? item.id : max, 0) + 1;
    const newRecord = { id: newId, ...record, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
    
    items.push(newRecord);
    data[this.collectionName] = items;
    this.write(data);
    return newRecord;
  }

  async update(updatedValues, options = {}) {
    const data = this.read();
    let items = data[this.collectionName] || [];
    let count = 0;

    items = items.map(item => {
      const match = options.where ? 
        Object.entries(options.where).every(([key, value]) => item[key] === value) : 
        false;

      if (match) {
        count++;
        return { ...item, ...updatedValues, updatedAt: new Date().toISOString() };
      }
      return item;
    });

    data[this.collectionName] = items;
    this.write(data);
    return [count];
  }

  async destroy(options = {}) {
    const data = this.read();
    let items = data[this.collectionName] || [];
    const initialLen = items.length;

    if (options.where) {
      items = items.filter(item => {
        return !Object.entries(options.where).every(([key, value]) => item[key] === value);
      });
    }

    data[this.collectionName] = items;
    this.write(data);
    return initialLen - items.length;
  }
}

export const UserJSON = new JSONModel('users');
export const ProductJSON = new JSONModel('products');
export const OrderJSON = new JSONModel('orders');
export const OrderItemJSON = new JSONModel('orderItems');
