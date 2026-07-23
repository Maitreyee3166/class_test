const User = require('../models/user');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken')
const Product = require('../models/product');

class UserController {

    async CheckAuth(req, res, next) {
        try {
            if (req.user) {
                next()
            } else {
                res.redirect('/user/login')
            }
        } catch (error) {
            console.log(error);

        }
    }

    userregisterview(req, res) {
        return res.render('user/userregister')
    }

    async userregistercreate(req, res) {
        try {
            const { name, email, password } = req.body;

            if (!name || !email || !password) {
                console.log("all field required");
                return res.redirect('/');

            }

            const existUser = await User.findOne({ email });

            if (existUser) {
                console.log("user already exist");
                return res.redirect('/');

            }

            console.log(req.body);
            
            const salt = await bcrypt.genSalt(10);
            const hashPassword = await bcrypt.hash(password, salt);

            const userdata = new User({ name, email, password: hashPassword });

            const result = await userdata.save();

            if (result) {
                console.log('user created successfully');
                return res.redirect('/user/login');

            }

        } catch (error) {
            console.log(error.message);
            return res.redirect('/');
        }
    }

    userloginview(req, res) {

        return res.render('user/userlogin')
    }

    async userlogincreate(req, res) {
        try {
            const { email, password } = req.body;

        //    console.log(req.body);
           

            if (!email || !password) {
                return res.redirect("/user/login");
                console.log("all filed require");
            }

            const existingUser = await User.findOne({ email });
            if (!existingUser) {
                return res.redirect("/user/login");
                console.log("user not found");
            }

            const isMatch = await bcrypt.compare(password, existingUser.password);

            if (!isMatch) {
                return res.redirect("/user/login");
                console.log("invalid credentials");
            } else {
                const token = jwt.sign(
                    {
                        id: existingUser._id,
                        name: existingUser.name,
                        email: existingUser.email,
                        phone: existingUser.phone,
                        role: existingUser.role
                    },
                    process.env.JWT_SECRECT,
                    { expiresIn: "1d" },
                );

                // const cookieOptions = {
                //     expires: new Date(Date.now() + expiresIn * 1000),
                //     httpOnly:true
                // }

                if (token) {
                    res.cookie("token", token);
                    
                    if(existingUser.role === 'user'){
                        return res.redirect("/user/dashboard");
                    } else{ 
                        return res.redirect("/admin/dashboard");
                    }
                    
                } else {
                    return res.redirect("/user/login");
                    console.log("invalid credentials");
                }
            }
        } catch (error) {
            return res.redirect("/user/login");
            console.log(error.message);
        }
    }

    async userdashboard(req, res) {

        try {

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
            
            return res.render("user/userdashboard", {
                data: allProducts,
                userdata: req.user,
                
            });

        } catch (error) {

            console.log(error.message);

        }
    }

    logout(req, res) {
        res.clearCookie('token');
        res.redirect('/user/login');
    }

}


module.exports = new UserController()