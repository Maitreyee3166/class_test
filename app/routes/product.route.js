const express = require('express');

const productController = require('../controller/product.controller')
const roleCheck = require('../middleware/roleCheck')
const AuthCheck = require('../middleware/AuthCheck');
const productImage = require('../utils/cloudinary');

const router = express.Router();



// product

router.get('/createview', AuthCheck, roleCheck('admin'), productController.productview);
router.post('/create', AuthCheck, roleCheck('admin'), productImage.single('image'), productController.createProduct);

router.get('/edit/:id', AuthCheck, roleCheck('admin'), productController.productedit);
router.post('/update/:id', AuthCheck, roleCheck('admin'), productImage.single('image'), productController.productupdate);
router.get('/delete/:id', AuthCheck, roleCheck('admin'), productController.productdelete);

router.get('/restore', AuthCheck, roleCheck('admin'), productController.restoreview);
router.get('/restore/:id', AuthCheck, roleCheck('admin'), productController.Productrestore);

router.get('/singleproduct/:id', AuthCheck, roleCheck('admin', 'user'), productController.singleProduct);
router.get('/buy/:id', AuthCheck, roleCheck('user'), productController.buyProduct);
router.post('/order/create', AuthCheck, roleCheck('user'), productController.createOrder);
router.get("/orders", AuthCheck, roleCheck('user'), productController.orderList);


module.exports = router;