import ollama from "ollama";

const response = await ollama.chat({
    model: "qwen3:4b",
    think: false,
    messages: [
        { role: "system", content: "You explain things in simple words." },
        { role: "user", content: "Explain what tool calling is in three sentences." },
    ],
});

console.log(response.message.content);
console.log("Токены на вход:", response.prompt_eval_count);
console.log("Токены на выход:", response.eval_count);