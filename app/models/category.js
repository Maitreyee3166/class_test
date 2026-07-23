const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const CategorySchema = new Schema({
    categoryName: {
        type: String,
        required: true
    },
    image: {
        type: String,
        required: true
    },
    cloudinaryid: {
        type: String,
        // required: true
    },
    isStatus: {
        type: Boolean,
        default: true
    },
    
}, {
    timestamps: true,
    versionKey: false
});

const CategoryModel = mongoose.model('Category', CategorySchema);

module.exports = CategoryModel;
