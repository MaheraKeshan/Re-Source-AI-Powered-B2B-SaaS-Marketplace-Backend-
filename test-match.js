import axios from 'axios';

async function testMatch() {
    try {
        const payload = {
            query: "tex",
            products: [{
                _id: "60b8a",
                productId: "IS-0001",
                name: "Textile Scrap",
                category: "Textiles",
                description: "Good textile scrap"
            }, {
                _id: "71b8a",
                productId: "IS-0002",
                name: "Aluminium slag",
                category: "Metals",
                description: "Metal slag not related"
            }]
        };
        const res = await axios.post('http://localhost:3000/matchmake/find-matches', payload);
        console.log("RESPONSE:", res.data);
    } catch (e) {
        console.error("ERROR:", e.response ? e.response.data : e.message);
    }
}
testMatch();
