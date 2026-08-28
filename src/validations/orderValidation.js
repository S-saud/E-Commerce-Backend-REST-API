const Joi = require("joi");

const orderSchema = Joi.object({
  items: Joi.array()
    .items(
      Joi.object({
        product_id: Joi.number().required(),
        quantity: Joi.number().min(1).required(),
      })
    )
    .required(),

  coupon_code: Joi.string().optional(),
});

module.exports = { orderSchema };