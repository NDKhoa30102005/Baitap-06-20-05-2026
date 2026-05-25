const cron = require('node-cron');
const Order = require('../models/order');

// Run every 1 minute
const initOrderCron = () => {
  cron.schedule('* * * * *', async () => {
    try {
      console.log('>>> Running order cron job to auto-confirm older orders...');
      
      const thirtyMinutesAgo = new Date(Date.now() - 30 * 60 * 1000);
      
      // Find orders with status 'NEW' created more than 30 minutes ago
      const pendingConfirmOrders = await Order.find({
        status: 'NEW',
        createdAt: { $lte: thirtyMinutesAgo }
      });

      if (pendingConfirmOrders.length > 0) {
        console.log(`>>> Found ${pendingConfirmOrders.length} order(s) eligible for auto-confirmation.`);
        
        for (const order of pendingConfirmOrders) {
          order.status = 'CONFIRMED';
          order.statusHistory.push({
            status: 'CONFIRMED',
            changedAt: new Date(),
            changedBy: 'SYSTEM',
            note: 'Hệ thống tự động xác nhận đơn hàng sau 30 phút'
          });
          order.updatedAt = new Date();
          await order.save();
          console.log(`>>> Order ${order._id} has been auto-confirmed by SYSTEM.`);
        }
      }
    } catch (error) {
      console.error('>>> Error in order cron job:', error);
    }
  });
  console.log('>>> Order Auto-Confirmation Cron initialized successfully.');
};

module.exports = { initOrderCron };
