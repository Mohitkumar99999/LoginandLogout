const Joi = require('joi');

const signupValidation = (req, res, next) => {
    const schema = Joi.object({
        name: Joi.string().min(3).max(100).required(),
        email: Joi.string().email().optional(),
        phone: Joi.string().pattern(/^[0-9]{10}$/).optional(),
        password: Joi.string().min(4).required()
    }).or('email', 'phone');

    const { error } = schema.validate(req.body);
    if (error) {
        return res.status(400).json({ message: error.details[0].message });
    }
    next();
};

const loginValidation = (req, res, next) => {
    const schema = Joi.object({
        email: Joi.string().email().optional(),
        phone: Joi.string().pattern(/^[0-9]{10}$/).optional(),
        password: Joi.string().required()
    }).or('email', 'phone');

    const { error } = schema.validate(req.body);
    if (error) {
        return res.status(400).json({ message: error.details[0].message });
    }
    next();
};

module.exports = { signupValidation, loginValidation };