import { Product, isFallback } from '../db/db.js';

export const getAllProducts = async (req, res, next) => {
  try {
    const { category, search, sort } = req.query;

    // Fetch all products (adapts easily between MySQL and JSON files)
    let products = await Product.findAll();

    // 1. Search Query Filtering
    if (search) {
      const query = search.toLowerCase();
      products = products.filter(p => 
        p.name.toLowerCase().includes(query) || 
        p.description.toLowerCase().includes(query)
      );
    }

    // 2. Category Filtering
    if (category && category !== 'All') {
      products = products.filter(p => p.category.toLowerCase() === category.toLowerCase());
    }

    // 3. Sorting
    if (sort) {
      if (sort === 'price-asc') {
        products.sort((a, b) => Number(a.price) - Number(b.price));
      } else if (sort === 'price-desc') {
        products.sort((a, b) => Number(b.price) - Number(a.price));
      } else if (sort === 'rating') {
        products.sort((a, b) => Number(b.rating) - Number(a.rating));
      }
    }

    res.status(200).json(products);
  } catch (error) {
    next(error);
  }
};

export const getProductById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const product = await Product.findByPk(id);

    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    res.status(200).json(product);
  } catch (error) {
    next(error);
  }
};

export const createProduct = async (req, res, next) => {
  try {
    const { name, description, price, image, category, stock } = req.body;

    if (!name || !description || price === undefined || !image || !category || stock === undefined) {
      return res.status(400).json({ message: 'All product fields are required.' });
    }

    const newProduct = await Product.create({
      name,
      description,
      price: Number(price),
      image,
      category,
      stock: Number(stock),
      rating: 4.5 // Default rating for new items
    });

    res.status(201).json({
      message: 'Product created successfully!',
      product: newProduct
    });
  } catch (error) {
    next(error);
  }
};

export const updateProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, description, price, image, category, stock } = req.body;

    const product = await Product.findByPk(id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    const updatedData = {
      name: name || product.name,
      description: description || product.description,
      price: price !== undefined ? Number(price) : product.price,
      image: image || product.image,
      category: category || product.category,
      stock: stock !== undefined ? Number(stock) : product.stock
    };

    if (!isFallback) {
      // Sequelize update
      await product.update(updatedData);
    } else {
      // JSON DB update
      await Product.update(updatedData, { where: { id: Number(id) } });
    }

    const finalProduct = await Product.findByPk(id);
    res.status(200).json({
      message: 'Product updated successfully!',
      product: finalProduct
    });
  } catch (error) {
    next(error);
  }
};

export const deleteProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    const product = await Product.findByPk(id);

    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    if (!isFallback) {
      await product.destroy();
    } else {
      await Product.destroy({ where: { id: Number(id) } });
    }

    res.status(200).json({ message: 'Product deleted successfully.' });
  } catch (error) {
    next(error);
  }
};
