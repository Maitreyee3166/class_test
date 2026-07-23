const express = require('express');

const categoryController = require('../controller/category.controller');

const AuthCheck = require('../middleware/AuthCheck');

const categoryImage = require('../utils/cloudinary');

const router = express.Router();



// category

router.get('/view', AuthCheck, categoryController.categoryview);
router.post('/create', AuthCheck, categoryImage.single('image'), categoryController.createCategory);
router.get('/edit/:id', AuthCheck, categoryController.categoryEdit);
router.post('/update/:id', AuthCheck, categoryImage.single('image'), categoryController.categoryUpdate);
router.get('/delete/:id', AuthCheck, categoryController.categoryDelete);




module.exports = router;