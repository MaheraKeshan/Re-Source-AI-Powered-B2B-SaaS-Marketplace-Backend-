import Order from "../models/order.js";
import Product from "../models/product.js";
// ✅ Get Admin KPI Stats
export async function getKPIStats(req, res) {
    // Security: Admin Only
    if (!req.user || req.user.role !== "admin") {
        return res.status(403).json({ message: "Access Denied" });
    }

    try {
        // 1. General Stats (Financials)
        const totalRevenueData = await Order.aggregate([
            { $group: { _id: null, total: { $sum: "$total" }, count: { $sum: 1 } } }
        ]);
        const totalRevenue = totalRevenueData[0]?.total || 0;
        const totalOrders = totalRevenueData[0]?.count || 0;

        // 2. RDC Performance (Workload)
        // Counts how many non-pending orders each RDC is handling
        const rdcPerformance = await Order.aggregate([
            { $match: { status: { $ne: "pending" } } }, 
            { $group: { _id: "$originRDC", count: { $sum: 1 } } },
            { $sort: { count: -1 } }
        ]);

        // 3. Driver Performance (Logistics)
        // Counts completed deliveries per driver
        const driverPerformance = await Order.aggregate([
            { $match: { status: "delivered" } },
            { $group: { _id: "$driver.name", deliveries: { $sum: 1 } } },
            { $sort: { deliveries: -1 } },
            { $limit: 10 } // Top 10 Drivers
        ]);

        // 4. Order Status Distribution
        const orderStatusDist = await Order.aggregate([
            { $group: { _id: "$status", count: { $sum: 1 } } }
        ]);

        // 5. CO2 Saved & Top Buyers / Sellers
        const productVolumeData = await Order.aggregate([
            { $match: { status: { $nin: ["canceled", "pending"] } } },
            { $unwind: "$products" },
            { $group: { _id: "$products.productInfo.productId", totalQty: { $sum: "$products.quantity" } } }
        ]);
        
        let totalVolume = 0;
        productVolumeData.forEach(p => totalVolume += p.totalQty);
        const totalCO2Saved = totalVolume * 2.5;

        // Top Buyers (by Order Total amount)
        const topBuyersData = await Order.aggregate([
            { $match: { status: { $ne: "canceled" } } },
            { $group: { _id: "$name", totalSpent: { $sum: "$total" } } },
            { $sort: { totalSpent: -1 } },
            { $limit: 6 }
        ]);

        // Top Sellers (by quantity sold)
        // Fetch producers for the aggregated products
        const productIds = productVolumeData.map(p => p._id).filter(Boolean);
        const productsFetched = await Product.find({ productId: { $in: productIds } }, "productId producerName");
        
        const producerMap = {};
        productsFetched.forEach(p => { producerMap[p.productId] = p.producerName || "Unknown Producer"; });

        const sellerVolumes = {};
        productVolumeData.forEach(pv => {
            const pid = pv._id;
            if (!pid) return;
            const producerName = producerMap[pid] || "Unknown Producer";
            if (!sellerVolumes[producerName]) sellerVolumes[producerName] = 0;
            sellerVolumes[producerName] += pv.totalQty;
        });

        const topSellersData = Object.entries(sellerVolumes)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 6)
            .map(([name, qty]) => ({ name, value: qty }));

        res.json({
            totalOrders,
            totalRevenue,
            rdcPerformance: rdcPerformance.map(r => ({ name: r._id || "Unassigned", value: r.count })),
            driverPerformance: driverPerformance.map(d => ({ name: d._id || "Unknown", value: d.deliveries })),
            orderStatus: orderStatusDist.map(s => ({ name: s._id, value: s.count })),
            totalCO2Saved,
            topBuyers: topBuyersData.map(b => ({ name: b._id, value: b.totalSpent })),
            topSellers: topSellersData
        });

    } catch (error) {
        console.error("KPI Error:", error);
        res.status(500).json({ message: "Failed to fetch KPIs" });
    }
}

// ✅ Get Producer Sustainability Stats
export async function getProducerSustainabilityStats(req, res) {
    if (!req.user || req.user.role !== "producer") {
        return res.status(403).json({ message: "Access Denied: Producers Only" });
    }

    try {
        const producerEmail = req.user.email;

        // 1. Find all products associated with this producer
        const producerProducts = await Product.find({ producerId: producerEmail });
        const productIds = producerProducts.map(p => p.productId);

        if (productIds.length === 0) {
            return res.json({
                totalSold: 0,
                co2Saved: 0,
                trustScore: 100, // Baseline trust
                topBuyingProducts: [],
                topCustomers: [],
                co2Distribution: []
            });
        }

        // 2. Find all orders containing the producer's products (status 'delivered' usually counts as officially sold/saved)
        // We will grab ALL orders to be safe, but typically analytics exclude 'canceled'
        const orders = await Order.find({ 
            "products.productInfo.productId": { $in: productIds },
            status: { $nin: ["canceled"] }
        });

        let totalSold = 0;
        const productSales = {}; // Map of productId -> total quantity sold
        const customerVolumes = {}; // Map of customer email/name -> total quantity bought

        for (const order of orders) {
            for (const item of order.products) {
                const pid = item.productInfo?.productId;
                if (productIds.includes(pid)) {
                    totalSold += item.quantity;

                    // Aggregate product sales
                    if (!productSales[pid]) {
                        productSales[pid] = { name: item.productInfo.name, quantity: 0 };
                    }
                    productSales[pid].quantity += item.quantity;

                    // Aggregate customer volume
                    const custKey = order.name; 
                    if (!customerVolumes[custKey]) {
                        customerVolumes[custKey] = 0;
                    }
                    customerVolumes[custKey] += item.quantity;
                }
            }
        }

        // 3. Compute Environmental Impact
        // Mock constant: 2.5kg of CO2 saved per recycled/upcycled industrial unit sold
        const co2Saved = totalSold * 2.5;

        // 4. Transform Top Products (Line Chart Data Format & Donut Chart)
        const topBuyingProducts = Object.values(productSales)
            .sort((a, b) => b.quantity - a.quantity)
            .map(p => ({
                name: p.name.length > 10 ? p.name.substring(0,10) + '...' : p.name,
                value1: p.quantity,
                value2: Math.round(p.quantity * 0.8) // mock secondary comparison metric
            }));

        const co2Distribution = Object.values(productSales)
            .sort((a, b) => b.quantity - a.quantity)
            .slice(0, 3) // Top 3
            .map((p, i) => ({
                name: p.name.length > 10 ? p.name.substring(0,10) + '...' : p.name,
                value: p.quantity * 2.5,
                color: i === 0 ? '#10b981' : i === 1 ? '#059669' : '#047857' // Emerald palette
            }));

        // 5. Transform Top Customers
        const topCustomers = Object.entries(customerVolumes)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 4)
            .map(([name, qty]) => ({ name, quantity: qty }));

        res.json({
            totalSold,
            co2Saved,
            trustScore: 98, // Mock trust score based on good reviews context
            topBuyingProducts,
            topCustomers,
            co2Distribution
        });

    } catch (error) {
        console.error("Producer Analytics Error:", error);
        res.status(500).json({ message: "Failed to fetch producer stats", error: error.message });
    }
}

// ✅ Get Client Sustainability Stats
export async function getClientSustainabilityStats(req, res) {
    if (!req.user || (req.user.role !== "client" && req.user.role !== "customer")) {
        return res.status(403).json({ message: "Access Denied: Clients Only" });
    }

    try {
        const clientEmail = req.user.email;

        // 1. Find all orders placed by this client
        const orders = await Order.find({
            email: clientEmail,
            status: { $nin: ["canceled"] }
        });

        if (orders.length === 0) {
            return res.json({
                totalSold: 0,
                co2Saved: 0,
                trustScore: 100, // Baseline sustainability tier
                topBuyingProducts: [],
                topCustomers: [], // This maps to Favorite Sellers in UI
                co2Distribution: []
            });
        }

        let totalPurchased = 0;
        const productVolume = {}; // Map of productId -> quantity
        
        for (const order of orders) {
            for (const item of order.products) {
                const pid = item.productInfo?.productId;
                if (!pid) continue;

                totalPurchased += item.quantity;
                if (!productVolume[pid]) {
                    productVolume[pid] = { name: item.productInfo.name, quantity: 0 };
                }
                productVolume[pid].quantity += item.quantity;
            }
        }

        // 2. Resolve "Favorite Sellers" by querying Products
        const purchasedProductIds = Object.keys(productVolume);
        const resolvedProducts = await Product.find({ productId: { $in: purchasedProductIds } });
        
        const sellerVolumes = {}; // Map of producerName -> total quantity bought
        
        for (const prod of resolvedProducts) {
            const qty = productVolume[prod.productId]?.quantity || 0;
            const producerName = prod.producerName || "Unknown Producer";
            
            if (!sellerVolumes[producerName]) {
                sellerVolumes[producerName] = 0;
            }
            sellerVolumes[producerName] += qty;
        }

        // 3. Compute Environmental Impact (Same multiplier as producer for consistency)
        const co2Saved = totalPurchased * 2.5;

        // 4. Transform Top Products (Line Chart Data Format & Donut Chart)
        const topBuyingProducts = Object.values(productVolume)
            .sort((a, b) => b.quantity - a.quantity)
            .map(p => ({
                name: p.name.length > 10 ? p.name.substring(0,10) + '...' : p.name,
                value1: p.quantity,
                value2: Math.round(p.quantity * 0.8) 
            }));

        const co2Distribution = Object.values(productVolume)
            .sort((a, b) => b.quantity - a.quantity)
            .slice(0, 3) // Top 3 biggest impacted products
            .map((p, i) => ({
                name: p.name.length > 10 ? p.name.substring(0,10) + '...' : p.name,
                value: p.quantity * 2.5,
                color: i === 0 ? '#10b981' : i === 1 ? '#059669' : '#047857'
            }));

        // 5. Transform Top Sellers (reusing `topCustomers` key so Frontend doesn't need branching mapping)
        const topSellers = Object.entries(sellerVolumes)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 4)
            .map(([name, qty]) => ({ name, quantity: qty }));

        res.json({
            // Using `totalSold` key because frontend scorecard expects it, but semantically its `totalBought`
            totalSold: totalPurchased, 
            co2Saved,
            trustScore: 98, // Mock sustainability tier based on recent buying
            topBuyingProducts,
            topCustomers: topSellers, // Maps to 'Favorite Sellers' in Dashboard
            co2Distribution
        });

    } catch (error) {
        console.error("Client Analytics Error:", error);
        res.status(500).json({ message: "Failed to fetch client stats", error: error.message });
    }
}