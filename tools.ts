import ollama from "ollama";

const orders: Record<string, string> = {
    "1001": "paid, waiting for shipment",
    "1002": "delivered",
};

function getOrderStatus(orderId: string): string {
    return orders[orderId] ?? "order not found";
}

const tools = [
    {
        type: "function",
        function: {
            name: "getOrderStatus",
            description: "Returns the status of an order by its ID",
            parameters: {
                type: "object",
                required: ["orderId"],
                properties: {
                    orderId: { type: "string", description: "Order ID, for example 1001" },
                },
            },
        },
    },
];

const messages: any[] = [
    { role: "user", content: "What is the status of order 1001?" },
];

const first = await ollama.chat({ model: "qwen3:4b", think: false, messages, tools });
messages.push(first.message);

if (first.message.tool_calls?.length) {
    for (const call of first.message.tool_calls) {
        console.log("Модель вызывает:", call.function.name, call.function.arguments);
        const result = getOrderStatus(String(call.function.arguments.orderId));
        messages.push({ role: "tool", tool_name: call.function.name, content: result });
    }
    const second = await ollama.chat({ model: "qwen3:4b", think: false, messages, tools });
    console.log("Ответ:", second.message.content);
} else {
    console.log("Модель не вызвала инструмент:", first.message.content);
}