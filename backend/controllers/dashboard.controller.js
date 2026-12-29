const Item = require('../models/Item');

// GET /api/dashboard
const getDashboardStats = async (req, res) => {
  try {
    const [
      totalReports,
      lostItems,
      foundItems,
      openReports,
      returnedItems,
    ] = await Promise.all([
      Item.countDocuments(),
      Item.countDocuments({ reportType: 'Lost' }),
      Item.countDocuments({ reportType: 'Found' }),
      Item.countDocuments({ status: 'Open' }),
      Item.countDocuments({ status: 'Returned' }),
    ]);

    return res.status(200).json({
      totalReports,
      lostItems,
      foundItems,
      openReports,
      returnedItems,
    });
  } catch (error) {
    console.error('Failed to fetch dashboard statistics', error);
    return res.status(500).json({
      message: 'Failed to fetch dashboard statistics',
    });
  }
};

module.exports = {
  getDashboardStats,
};
