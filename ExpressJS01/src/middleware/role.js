const isSeller = (req, res, next) => {
  if (req.user && (req.user.role === 'Shop' || req.user.role === 'Admin')) {
    next();
  } else {
    return res.status(403).json({
      EC: -1,
      EM: "Bạn không có quyền truy cập chức năng này (Yêu cầu quyền Seller/Admin)."
    });
  }
};

module.exports = { isSeller };
