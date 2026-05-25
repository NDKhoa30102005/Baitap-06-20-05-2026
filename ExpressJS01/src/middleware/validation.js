const Joi = require('joi');

const validateCartAddUpdate = (req, res, next) => {
  const schema = Joi.object({
    productId: Joi.string().hex().length(24).required().messages({
      'string.empty': 'Mã sản phẩm không được để trống',
      'string.length': 'Mã sản phẩm không hợp lệ',
      'any.required': 'Mã sản phẩm là bắt buộc'
    }),
    quantity: Joi.number().integer().min(1).required().messages({
      'number.base': 'Số lượng phải là số',
      'number.min': 'Số lượng tối thiểu là 1',
      'any.required': 'Số lượng là bắt buộc'
    }),
    color: Joi.string().default('Đen')
  });

  const { error } = schema.validate(req.body);
  if (error) {
    return res.status(400).json({
      EC: -1,
      EM: error.details[0].message
    });
  }
  next();
};

const validateCheckout = (req, res, next) => {
  const schema = Joi.object({
    shippingAddress: Joi.object({
      fullName: Joi.string().trim().required().messages({
        'string.empty': 'Tên người nhận không được để trống',
        'any.required': 'Tên người nhận là bắt buộc'
      }),
      phone: Joi.string().trim().pattern(/^[0-9]{10,11}$/).required().messages({
        'string.empty': 'Số điện thoại không được để trống',
        'string.pattern.base': 'Số điện thoại phải từ 10 đến 11 chữ số',
        'any.required': 'Số điện thoại là bắt buộc'
      }),
      address: Joi.string().trim().required().messages({
        'string.empty': 'Địa chỉ giao hàng không được để trống',
        'any.required': 'Địa chỉ giao hàng là bắt buộc'
      })
    }).required().messages({
      'any.required': 'Thông tin giao hàng là bắt buộc'
    }),
    paymentMethod: Joi.string().valid('COD', 'WALLET').required().messages({
      'any.only': 'Phương thức thanh toán phải là COD hoặc WALLET',
      'any.required': 'Phương thức thanh toán là bắt buộc'
    })
  });

  const { error } = schema.validate(req.body);
  if (error) {
    return res.status(400).json({
      EC: -1,
      EM: error.details[0].message
    });
  }
  next();
};

module.exports = {
  validateCartAddUpdate,
  validateCheckout
};
