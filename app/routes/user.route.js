const express = require('express');


const userController = require('../controller/user.controller');
const AuthCheck = require('../middleware/AuthCheck');


const router = express.Router();

// user

router.get('/register', userController.userregisterview);
router.post('/register/create', userController.userregistercreate);

router.get('/login', userController.userloginview);
router.post('/login/create', userController.userlogincreate);

router.get('/dashboard', AuthCheck, userController.CheckAuth, userController.userdashboard);
router.get('/logout', AuthCheck, userController.CheckAuth, userController.logout)




module.exports = router;