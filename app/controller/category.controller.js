const Category = require("../models/category");
const User = require("../models/user");

const path = require("path");
const fs = require("fs");

const cloudinary = require("../config/cloudinary");


class CategoryController {

    categoryview(req, res) {
        return res.render("admin/categorycreate");
    }

    async createCategory(req, res) {
        try {
            const {
                categoryName,
                status
            } = req.body;

            // console.log(req.body);

            const existingCategory = await Category.findOne({categoryName});

            // console.log(existingCategory);

            if (existingCategory) {
                console.log("Category already exist");
                return res.redirect("/category/view");
            }

            const newCategory = new Category({
                categoryName,
                status,
            });

            if (req.file) {
                newCategory.image = req.file.path;
                newCategory.cloudinaryid = req.file.filename;
            }

            const result = await newCategory.save();

            if (result) {
                console.log("Category created successfully");
                return res.redirect("/admin/dashboard");
            } else {
                return res.redirect("/category/view");
            }

        } catch (error) {
            console.log(error);
            return res.redirect("/category/view");
        }
    }

    async categoryEdit(req, res) {
        try {

            const id = req.params.id;

            const editProduct = await Category.findById(id);

            // console.log(editProduct);

            return res.render("admin/categoryedit", {
                data: editProduct,
            });
        } catch (error) {
            console.log(error);
        }
    }

    async categoryUpdate(req, res) {
        try {
            const id = req.params.id;

            const category = await Category.findById(id);

            if (req.file) {

                let deletedImage = await cloudinary.uploader.destroy(
                    category.cloudinaryid
                );
                req.body.image = req.file.path;
                req.body.cloudinaryid = req.file.filename;
            }

            const updatedCategory = await Category.findByIdAndUpdate(id, req.body, { new: true })

            console.log("product updated successfully");

            return res.redirect("/admin/dashboard");
        } catch (error) {
            console.log(error);
            return res.redirect(`/category/edit/${req.params.id}`);
        }
    }

    async categoryDelete(req, res) {
        try {
            const id = req.params.id;

            await Category.findByIdAndUpdate(
                id,
                { isStatus: false },
                { new: true },
            );

            return res.redirect("/admin/dashboard");

        } catch (error) {
            console.log(error);
            return res.redirect("/admin/dashboard");
        }
    }
}

module.exports = new CategoryController();
