import axios from 'axios';

async function testFrontendLogic() {
    try {
        console.log("1. Fetching all products");
        const allProductsRes = await axios.get('http://localhost:3000/products');
        const allProducts = allProductsRes.data;
        console.log(`- Retrieved ${allProducts.length} products`);
        if (allProducts.length > 0) {
            console.log("Sample Product IDs:");
            console.log(" _id:", allProducts[0]._id, " productId:", allProducts[0].productId);
        }

        console.log("\n2. Simulating AI Match for 'tex'");
        const matchRes = await axios.post('http://localhost:3000/matchmake/find-matches', {
            query: "tex",
            products: allProducts
        });
        
        const matchedIds = matchRes.data.matchedIds || [];
        console.log("- Backend returned matchedIds:", matchedIds);
        
        console.log("\n3. Frontend Filtering logic:");
        const finalMatches = allProducts.filter(p =>
            matchedIds.includes(p._id) || matchedIds.includes(p.productId)
        );
        console.log("- FinalMatches count:", finalMatches.length);
        if (finalMatches.length > 0) {
            console.log("- Matched product names:", finalMatches.map(p => p.name).join(', '));
        } else {
            console.log("- WARNING: filter failed to match the IDs!");
        }

    } catch (error) {
        console.error("Test failed:", error?.response?.data || error);
    }
}

testFrontendLogic();
