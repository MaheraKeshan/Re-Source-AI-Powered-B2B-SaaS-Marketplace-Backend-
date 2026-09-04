import axios from 'axios';

async function testFrontendLogic() {
    try {
        const allProductsRes = await axios.get('http://localhost:3000/products');
        const allProducts = allProductsRes.data;
        const p = allProducts[0];

        console.log("Input Prod _id:", p._id, "type:", typeof p._id);

        const matchRes = await axios.post('http://localhost:3000/matchmake/find-matches', {
            query: "tex",
            products: allProducts
        });

        const matchedIds = matchRes.data.matchedIds || [];
        console.log("matchedIds array:", JSON.stringify(matchedIds));
        if (matchedIds.length > 0) {
            console.log("matchedIds[0] type:", typeof matchedIds[0]);
            console.log("Is equal:", matchedIds[0] === p._id);
            console.log("Length comparison:", matchedIds[0].length, "vs", p._id.length);
        }

    } catch (error) {
        console.error("Test failed:", error?.response?.data || error);
    }
}

testFrontendLogic();
