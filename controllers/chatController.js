import { InferenceClient } from '@huggingface/inference'; //

export const handleChat = async (req, res) => {
    try {
        const hf = new InferenceClient(process.env.HF_TOKEN); //
        const { messages } = req.body;

        if (!messages || !Array.isArray(messages)) {
            return res.status(400).json({ error: "A 'messages' array is required." });
        }

        // Instructions smuggled into the first user message to avoid 'system' role errors
        const systemInstruction = "Instruction: You are the Re-Source Negotiation Bot, a neutral mediator for an industrial symbiosis marketplace. Help draft responses and answer technical questions professionally.\n\nUser Message: ";

        const formattedMessages = messages.map((msg, index) => {
            if (index === 0 && msg.role === 'user') {
                return { role: "user", content: systemInstruction + msg.content };
            }
            // Ensure roles are strictly 'user' or 'assistant'
            return {
                role: msg.role === 'bot' ? 'assistant' : msg.role,
                content: msg.content
            };
        });

        const response = await hf.chatCompletion({
            model: "Qwen/Qwen2.5-7B-Instruct:fastest",
            messages: formattedMessages,
            max_tokens: 500,
        });

        res.json({ reply: response.choices[0].message.content });

    } catch (error) {
        // Detailed logging to help you see the exact provider error in your terminal
        console.error("HF API Error:", error.message);
        res.status(500).json({ error: "AI Processing Failed: " + error.message });
    }
};