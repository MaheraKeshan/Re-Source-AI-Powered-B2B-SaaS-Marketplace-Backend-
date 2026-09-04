import mongoose from 'mongoose';

const productSchema = mongoose.Schema({
	productId: {
		type: String,
		required: true,
		unique: true
	},
	name: {
		type: String,
		required: true
	},
	description: {
		type: String,
		required: true
	},
	labelledPrice: {
		type: Number,
		required: true
	},
	altNames: [
		{ type: String }
	],
	image: [
		{ type: String }
	],
	price: {
		type: Number,
		required: true
	},
	stock: {
		type: Number,
		required: true
	},
	isAvailable: {
		type: Boolean,
		required: true,
		default: true
	},
	producerId: {
		type: String,
		required: true
	},
	producerName: {
		type: String,
		required: true
	},
	category: {
		type: String,
		required: true
	},
	quantity: {
		type: String,
		required: true
	}
});

const Product = mongoose.model("products", productSchema)

export default Product;