import { Order, OrderItem, Product, isFallback, sequelize } from '../db/db.js';
import { ProductJSON, OrderItemJSON } from '../db/jsonDb.js';

export const createOrder = async (req, res, next) => {
  const userId = req.user.id;
  const { items, shippingAddress, paymentMethod } = req.body;

  if (!items || items.length === 0) {
    return res.status(400).json({ message: 'Cannot place an order with an empty shopping cart.' });
  }
  if (!shippingAddress) {
    return res.status(400).json({ message: 'Shipping address is required.' });
  }

  // If using Sequelize/MySQL, we can run inside a database transaction
  let transaction = null;

  try {
    let calculatedTotal = 0;
    const validatedItems = [];

    // 1. Validate all products and stock availability
    for (const item of items) {
      const product = await Product.findByPk(item.productId);
      if (!product) {
        return res.status(404).json({ message: `Product ID ${item.productId} not found.` });
      }
      if (product.stock < item.quantity) {
        return res.status(400).json({ message: `Insufficient stock for product "${product.name}". Available: ${product.stock}, Requested: ${item.quantity}` });
      }

      calculatedTotal += Number(product.price) * item.quantity;
      validatedItems.push({
        productId: product.id,
        quantity: item.quantity,
        price: Number(product.price),
        productInstance: product
      });
    }

    let order;

    if (!isFallback) {
      // 2. MySQL transaction
      transaction = await sequelize.transaction();

      order = await Order.create({
        userId,
        total: calculatedTotal,
        shippingAddress,
        paymentMethod: paymentMethod || 'Credit Card',
        status: 'Placed'
      }, { transaction });

      // Create order items and deduct stock
      for (const item of validatedItems) {
        await OrderItem.create({
          orderId: order.id,
          productId: item.productId,
          quantity: item.quantity,
          price: item.price
        }, { transaction });

        // Deduct stock
        await item.productInstance.update({
          stock: item.productInstance.stock - item.quantity
        }, { transaction });
      }

      await transaction.commit();
    } else {
      // 3. Fallback file-based DB
      order = await Order.create({
        userId,
        total: calculatedTotal,
        shippingAddress,
        paymentMethod: paymentMethod || 'Credit Card',
        status: 'Placed'
      });

      for (const item of validatedItems) {
        await OrderItem.create({
          orderId: order.id,
          productId: item.productId,
          quantity: item.quantity,
          price: item.price
        });

        // Deduct stock
        await ProductJSON.update({
          stock: item.productInstance.stock - item.quantity
        }, { where: { id: item.productId } });
      }
    }

    res.status(201).json({
      message: 'Order placed successfully!',
      orderId: order.id,
      total: calculatedTotal
    });

  } catch (error) {
    if (transaction) await transaction.rollback();
    next(error);
  }
};

export const getUserOrders = async (req, res, next) => {
  try {
    const userId = req.user.id;
    let orders;

    if (!isFallback) {
      orders = await Order.findAll({
        where: { userId },
        include: [
          {
            model: OrderItem,
            as: 'items',
            include: [{ model: Product, as: 'product' }]
          }
        ],
        order: [['createdAt', 'DESC']]
      });
    } else {
      orders = await Order.findAll({ where: { userId } });
    }

    res.status(200).json(orders);
  } catch (error) {
    next(error);
  }
};

export const getOrderById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const userRole = req.user.role;
    
    let order;

    if (!isFallback) {
      order = await Order.findByPk(id, {
        include: [
          {
            model: OrderItem,
            as: 'items',
            include: [{ model: Product, as: 'product' }]
          }
        ]
      });
    } else {
      order = await Order.findByPk(id);
    }

    if (!order) {
      return res.status(404).json({ message: 'Order not found.' });
    }

    // Authorization: User can only see their own order, Admin can see any order
    if (order.userId !== userId && userRole !== 'admin') {
      return res.status(403).json({ message: 'Access Denied: Cannot view other users\' orders.' });
    }

    res.status(200).json(order);
  } catch (error) {
    next(error);
  }
};

export const getAllOrders = async (req, res, next) => {
  try {
    let orders;

    if (!isFallback) {
      orders = await Order.findAll({
        include: [
          {
            model: OrderItem,
            as: 'items',
            include: [{ model: Product, as: 'product' }]
          }
        ],
        order: [['createdAt', 'DESC']]
      });
    } else {
      orders = await Order.findAll();
    }

    res.status(200).json(orders);
  } catch (error) {
    next(error);
  }
};

export const updateOrderStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = ['Placed', 'Processing', 'Shipped', 'Out for Delivery', 'Delivered', 'Cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: `Invalid status: Choose from ${validStatuses.join(', ')}` });
    }

    const order = await Order.findByPk(id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found.' });
    }

    if (!isFallback) {
      await order.update({ status });
    } else {
      await Order.update({ status }, { where: { id: Number(id) } });
    }

    res.status(200).json({
      message: `Order status updated to "${status}" successfully.`,
      orderId: id,
      status
    });
  } catch (error) {
    next(error);
  }
};
