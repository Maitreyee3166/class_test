const Product = require("../models/product");
const User = require("../models/user");
const Category = require("../models/category");
const Order = require("../models/order");
const path = require("path");
const fs = require("fs");
const mongoose = require('mongoose');

const cloudinary = require("../config/cloudinary");


class ProductController {

    async productview(req, res) {
        try {
            const categories = await Category.find({
                isStatus: true
            });

            return res.render("admin/productcreate", { categories });
        } catch (error) {
            console.log(error);
            return res.redirect("/admin/dashboard");
        }

    }

    async createProduct(req, res) {
        try {
            // console.log(req.file);

            const {
                productname,
                category,
                stock,
                price,
                status,
            } = req.body;

            // console.log(req.body);

            const existingProduct = await Product.findOne({
                productname,
                category
            });

            if (existingProduct) {
                return res.redirect("/product/createview");
            }

            const newProduct = new Product({
                productname,
                category,
                price,
                stock,
                status,
                createdBy: req.user.id
            });

            if (req.file) {
                newProduct.image = req.file.path;
                newProduct.cloudinaryid = req.file.filename;
            }

            const result = await newProduct.save();

            if (result) {
                console.log("product created successfully");
                return res.redirect("/admin/dashboard");
            } else {
                return res.redirect("/product/createview");
            }

        } catch (error) {
            console.log(error);
            return res.redirect("/product/createview");
        }
    }

    async productedit(req, res) {
        try {
            const id = req.params.id;

            const updateProduct = await Product.aggregate([

                {
                    $match: {
                        _id: new mongoose.Types.ObjectId(req.params.id),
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

            const allCategories = await Category.find({
                isStatus: true
            });

            console.log(updateProduct);
            
            return res.render("admin/productupdate", {
                updateProduct,
                categories: allCategories
            });
        } catch (error) {
            console.log(error);
        }
    }

    async productupdate(req, res) {
        try {
            const id = req.params.id;

            const product = await Product.findById(id);

            if (req.file) {

                let deletedImage = await cloudinary.uploader.destroy(
                    product.cloudinaryid,
                );

                req.body.image = req.file.path;
                req.body.cloudinaryid = req.file.filename;
            }

            const updatedProduct = await Product.findByIdAndUpdate(id, req.body, { new: true });

            console.log("product updated successfully");

            return res.redirect("/admin/dashboard");
        } catch (error) {
            console.log(error);
            return res.redirect(`/product/edit/${req.params.id}`);
        }
    }

    async productdelete(req, res) {
        try {
            const id = req.params.id;

            const deleteProduct = await Product.findByIdAndUpdate(
                id,
                { isDelete: true },
                { new: true },
            );

            return res.redirect("/admin/dashboard");

        } catch (error) {
            console.log(error);
            return res.redirect("/admin/dashboard");
        }
    }

    async singleProduct(req, res) {
        try {
            const id = req.params.id;

            // const singleProduct = await Product.findById(id);

            const singleProduct = await Product.aggregate([

                {
                    $match: {
                        _id: new mongoose.Types.ObjectId(req.params.id),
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

            // console.log(singleProduct);

            if (singleProduct) {

                return res.render('user/singleProduct', {
                    data: singleProduct,
                    userdata: req.user
                });
            }
        } catch (error) {
            console.log(error);

        }
    }

    async restoreview(req, res) {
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

            const restoreproducts = await Product.aggregate([
                {
                    $match: {
                        isDelete: true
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


            const allCategories = await Category.find({ isStatus: true });

            return res.render("admin/restore", {
                data: allProducts,
                userdata: req.user,
                category: allCategories,
                restoreproducts
            });

        } catch (error) {
            console.log(error);

        }
    }

    async Productrestore(req, res) {
        try {

            const id = req.params.id;

            const restoreproduct = await Product.findByIdAndUpdate(id, { isDelete: false }, { new: true });

            // console.log(restoreproduct);

            return res.redirect("/admin/dashboard");

        } catch (error) {
            console.log(error);
            return res.redirect("/product/restore");
        }
    }

    async buyProduct(req, res) {
        try {

            const product = await Product.aggregate([

                {
                    $match: {
                        _id: new mongoose.Types.ObjectId(req.params.id),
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

            if (!product) {
                return res.redirect("/admin/dashboard");
            }

            res.render("user/buy", {
                data: product,
                userdata: req.user
            });

        } catch (error) {
            console.log(error);
        }
    };

    async createOrder(req, res) {
        try {
            const { productId, quantity } = req.body;

            // Find product
            const product = await Product.findById(productId);

            // Check stock
            if (product.stock < Number(quantity)) {
                return res.status(400).send("Insufficient stock");
            }

            // Create order
            const order = await Order.create({
                user: req.user.id, // Logged-in user ID
                products: [
                    {
                        product: product._id,
                        quantity: Number(quantity),
                        price: product.price
                    }
                ],
                totalAmount: product.price * Number(quantity),
                status: "Pending"
            });

            // Reduce stock
            product.stock -= Number(quantity);
            await product.save();

            return res.redirect("/product/orders");

        } catch (error) {
            console.log(error);
            return res.status(500).send("Internal Server Error");
        }
    };

    async orderList(req, res) {
        try {

            const orders = await Order.aggregate([
                {
                    $match: {
                        user: new mongoose.Types.ObjectId(req.user.id)
                    }
                },
                {
                    $unwind: "$products"
                },
                {
                    $lookup: {
                        from: "products",
                        localField: "products.product",
                        foreignField: "_id",
                        as: "product"
                    }
                },
                {
                    $unwind: "$product"
                },
                {
                    $project: {
                        _id: 1,
                        status: 1,
                        createdAt: 1,
                        quantity: "$products.quantity",
                        price: "$products.price",
                        total: {
                            $multiply: ["$products.quantity", "$products.price"]
                        },
                        productName: "$product.productname",
                        productImage: "$product.image",
                        stock: "$product.stock"
                    }
                },
                {
                    $sort: {
                        createdAt: -1
                    }
                }
            ]);
            res.render("user/order", {
                orders,
                userdata: req.user
            });

        } catch (error) {
            console.log(error);
            res.redirect("/user/dashboard");
        }
    };
}

module.exports = new ProductController();
