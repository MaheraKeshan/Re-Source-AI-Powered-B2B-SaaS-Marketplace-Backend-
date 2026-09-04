import { InferenceClient } from '@huggingface/inference';

export const getAiMatches = async (req, res) => {
    const { query, products } = req.body;

    if (!query || !products || products.length === 0) {
        return res.status(400).json({ error: "Search query and product list are required." });
    }

    // ── Fallback: keyword match if AI is unavailable ──────────────────
    const keywordFallback = () => {
        const q = query.toLowerCase();
        const terms = q.split(/\s+/).filter(t => t.length > 2);
        const matched = products.filter(p => {
            const text = `${p.name} ${p.category} ${p.description}`.toLowerCase();
            return terms.some(term => text.includes(term));
        });
        return matched.map(p => p.productId);
    };

    // ── Check HF token ────────────────────────────────────────────────
    if (!process.env.HF_TOKEN) {
        console.warn("HF_TOKEN not set — using keyword fallback.");
        return res.json({ matchedIds: keywordFallback(), fallback: true });
    }

    try {
        const hf = new InferenceClient(process.env.HF_TOKEN);

        const productSummary = products.map(p =>
            `ID: "${p.productId}", Name: ${p.name}, Category: ${p.category}, Description: ${p.description}`
        ).join("\n");

        const instruction = `You are a strict Industrial Symbiosis Matchmaker. 
Compare the user's search query against the provided product list. 
Identify ONLY the products that are a direct semantic match or a highly relevant substitute for the search query. 
If no products are a good match, return an empty array []. Do not hallucinate or guess.

Search Query: "${query}"

Product List:
${productSummary}

Response Format: Return ONLY a valid JSON array of the matching product IDs. Example: ["IS-0001", "IS-0002"]. If no match, return [].`;

        const response = await hf.chatCompletion({
            model: "Qwen/Qwen2.5-7B-Instruct:fastest",
            messages: [{ role: "user", content: instruction }],
            max_tokens: 200,
        });

        const aiReply = response.choices[0].message.content;
        console.log("SEARCH QUERY:", query);
        console.log("RAW AI REPLY:", aiReply);

        let aiIds = [];
        try {
            const arrayMatch = aiReply.match(/\[.*\]/s);
            if (arrayMatch) {
                aiIds = JSON.parse(arrayMatch[0]);
            }
        } catch (parseError) {
            console.error("Could not parse AI JSON — using keyword fallback:", parseError);
        }

        // --- HYBRID SEARCH: Combine AI matches with traditional keyword matches ---
        const fallbackIds = keywordFallback();
        const combinedIds = [...new Set([...aiIds, ...fallbackIds])]; // Removes duplicates

        console.log("FINAL PARSED IDS:", combinedIds);
        res.json({ matchedIds: combinedIds });

    } catch (error) {
        console.error("HuggingFace API Error:", error?.message || error);

        // Graceful fallback — don't return 500 to the client
        const fallbackIds = keywordFallback();
        console.log("Using keyword fallback, matched:", fallbackIds.length, "products.");
        res.json({ matchedIds: fallbackIds, fallback: true });
    }
};