const User = require('../models/user');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken')
const Product = require('../models/product');
const Category = require('../models/category');


class AdminController {

    async CheckAuthAdmin(req, res, next) {
        try {
            if (req.user) {
                next()
            } else {
                res.redirect('/admin/login')
            }
        } catch (error) {
            console.log(error);

        }
    }

    adminregisterview(req, res) {
        return res.render('admin/adminregister')
    }

    async adminregistercreate(req, res) {
        try {
            const { name, email, password } = req.body;

            if (!name || !email || !password) {
                console.log("all field required");
                return res.redirect('/admin/register');

            }

            const existUser = await User.findOne({ email });

            if (existUser) {
                console.log("user already exist");
                return res.redirect('/admin/register');

            }

            // console.log(req.body);
            
            const salt = await bcrypt.genSalt(10);
            const hashPassword = await bcrypt.hash(password, salt);

            const userdata = new User({ name, email, password: hashPassword, role: "admin" });

            const result = await userdata.save();

            if (result) {
                console.log('user created successfully');
                return res.redirect('/user/login');

            }

        } catch (error) {
            console.log(error.message);
            return res.redirect('/admin/register');
        }
    }

    async admindashboard(req, res) {
         
        try {
            const allCategories = await Category.find({ isStatus: true });

            const allProducts = await Product.aggregate([
                {
                    $match: {
                        isDelete: false
                    }
                },
                {
                    $lookup: {
                        from: "categories",
                        localField: "category",
                        foreignField: "_id",
                        as: "category",
                    },
                },
                {
                    $unwind: "$category"
                }

            ]);

            // console.log(allProducts);
            // console.log(req.user);

            return res.render('admin/admindashboard', {

                data: allProducts,

                userdata: req.user,

                category: allCategories,

            });

        } catch (error) {
       
            console.log(error.message);
            res.redirect('/admin/login')
        }
    }
}


module.exports = new AdminController();