const express = require('express');

const userController = require('./user.route');
const adminController = require('./admin.route');
const productController = require('./product.route')
const categoryController = require('./category.route')

const router = express.Router();


// user

router.use('/user', userController);


// admin 

router.use('/admin', adminController);


// product

router.use("/product", productController);


// category

router.use('/category', categoryController);


module.exports = router;