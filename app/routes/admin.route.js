const express = require('express');

const adminController = require('../controller/admin.controller');

const AuthCheck = require('../middleware/AuthCheck');

const router = express.Router();


// admin

router.get('/register', adminController.adminregisterview);
router.post('/register/create', adminController.adminregistercreate);
router.get('/dashboard', AuthCheck, adminController.admindashboard);


module.exports = router;