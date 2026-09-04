import Product from "../models/product.js";
import { isAdmin, isProducer } from "./userController.js";

// ✅ MODIFIED: Allows Admin AND producer to see all products (even hidden ones)
export async function getProducts(req, res) {
    try {
        // Check if user is Admin OR Producer
        const isAuthorizedAdmin = isAdmin(req);
        const isAuthorizedProducer = isProducer(req);

        if (isAuthorizedAdmin) {
            const products = await Product.find();
            res.json(products);
        } else if (isAuthorizedProducer) {
            // ✅ Silent Migration: Automatically claim legacy products that were saved with an undefined producerId
            await Product.updateMany(
                { $or: [{ producerId: "undefined" }, { producerId: null }, { producerId: { $exists: false } }, { producerId: "" }] },
                { $set: { producerId: req.user.email, producerName: `${req.user.firstName} ${req.user.lastName}` } }
            );

            // ✅ Filter: Producer only sees their own products
            const products = await Product.find({ producerId: req.user.email });
            res.json(products);
        } else {
            // Customers/Public see all available products
            const products = await Product.find({ isAvailable: true });
            res.json(products);
        }
    } catch (err) {
        res.status(500).json({
            message: "Failed to get products",
            error: err.message
        });
    }
}

export async function saveProduct(req, res) {
    if (!isAdmin(req) && !isProducer(req)) {
        res.status(403).json({
            message: "You are not authorized to add a product"
        });
        return;
    }

    try {
        let productId = req.body.productId;

        // ✅ AUTO-GENERATE PRODUCT ID if not provided
        if (!productId) {
            // Find the last product with an "IS-" ID to increment
            const lastProduct = await Product.findOne({ productId: /^IS-/ }).sort({ productId: -1 });

            let nextNumber = 1;
            if (lastProduct) {
                const lastIdString = lastProduct.productId;
                const lastNumber = parseInt(lastIdString.split('-')[1], 10);
                if (!isNaN(lastNumber)) {
                    nextNumber = lastNumber + 1;
                }
            }
            productId = "IS-" + String(nextNumber).padStart(4, "0");
        } else {
            // ✅ CHECK FOR DUPLICATES if manual ID is provided
            const existingProduct = await Product.findOne({ productId });
            if (existingProduct) {
                return res.status(409).json({
                    message: `Product ID '${productId}' already exists. Please use a unique ID or leave it blank to auto-generate.`
                });
            }
        }

        const productData = {
            ...req.body,
            productId, // Use the generated or validated ID
            producerId: req.user.email,
            producerName: `${req.user.firstName} ${req.user.lastName}`
        };

        const product = new Product(productData);
        await product.save();

        res.json({
            message: "Product added successfully",
            productId: productId
        });

    } catch (err) {
        res.status(500).json({
            message: "Failed to add Product",
            error: err.message
        });
    }
}

// delete product
export async function deleteProduct(req, res) {
    if (!isAdmin(req) && !isProducer(req)) {
        res.status(403).json({
            message: "You are not authorized to delete a product"
        });
        return;
    }
    try {
        await Product.deleteOne({ productId: req.params.productId });
        res.json({
            message: "Product deleted successfully"
        });
    } catch (err) {
        res.status(500).json({
            message: "Failed to delete product",
            error: err.message
        });
    }
}

export async function updateProduct(req, res) {
    if (!isAdmin(req) && !isProducer(req)) {
        res.status(403).json({
            message: "You are not authorized to update a product"
        });
        return;
    }

    const productId = req.params.productId;
    const updatingData = req.body;

    try {
        if (isProducer(req) && !isAdmin(req)) {
            // Find the product first to verify ownership
            const existingProduct = await Product.findOne({ productId: productId });
            if (!existingProduct) {
                return res.status(404).json({ message: "Product not found" });
            }
            if (existingProduct.producerId !== req.user.email) {
                return res.status(403).json({ message: "You can only update your own products" });
            }
        }

        await Product.updateOne({ productId: productId }, updatingData);
        res.json({
            message: "Product update successfully"
        });
    } catch (err) {
        res.status(500).json({
            message: "Failed to update product",
            error: err.message
        });
    }
}

export async function getProductById(req, res) {
    const productId = req.params.productId;

    try {
        const product = await Product.findOne({ productId: productId });
        if (product == null) {
            res.status(404).json({
                message: "Product not found"
            });
            return;
        }

        // If product is available, everyone can see it
        if (product.isAvailable) {
            res.json(product);
        } else {
            // If NOT available, check permissions
            const isAuthorized = isAdmin(req) || (req.user && req.user.role === "rdc_staff");

            if (isAuthorized) {
                res.json(product);
            } else {
                res.status(404).json({
                    message: "Product not found"
                });
            }
        }
    } catch (err) {
        res.status(500).json({
            message: "Failed to get product",
            error: err.message
        });
    }
}

export async function searchProducts(req, res) {
    const query = req.params.query?.trim();

    if (!query) {
        return res.status(400).json({
            message: "Search query is required"
        });
    }

    try {
        const searchFilter = {
            isAvailable: true, // only searchable public products
            $or: [
                { name: { $regex: query, $options: "i" } },
                { productId: { $regex: query, $options: "i" } },
                { description: { $regex: query, $options: "i" } },
                { category: { $regex: query, $options: "i" } },
                { altNames: { $elemMatch: { $regex: query, $options: "i" } } }
            ]
        };

        const products = await Product.find(searchFilter).limit(20);

        res.json(products);
    } catch (err) {
        res.status(500).json({
            message: "Failed to search products",
            error: err.message
        });
    }
}