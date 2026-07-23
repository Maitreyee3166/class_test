const mongoose = require('mongoose');
const Schema = mongoose.Schema;


const ProductSchema = new Schema({
    productname: {
        type: String,
        required: true
    },
    
    category: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Category'
    },
    price: {
        type: Number,
        required: true
    },
    stock: {
        type: Number,
        // required: true
        default: 5
    },
    image: {
        type: String,
        required: true
    },
    cloudinaryid: {
        type: String,
        // required: true
    },
    status: {
        type: String,
        enum: ["active", "inactive"],
        default: "inactive"
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'admin'
    },
    isDelete: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true,
    versionKey: false
});

const ProductModel = mongoose.model('product', ProductSchema);

module.exports = ProductModel;
