import { Bot } from "grammy";
import ollama from "ollama";
import { getOrderStatus } from "./orders.ts";

const MODEL = "qwen3:4b-instruct"; // твоя модель

const token = process.env.BOT_TOKEN;
if (!token) throw new Error("BOT_TOKEN не задан в .env");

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

function clean(text: string): string {
    const i = text.lastIndexOf("</think>");
    return (i === -1 ? text : text.slice(i + "</think>".length)).trim();
}

async function answer(question: string): Promise<string> {
    const messages: any[] = [
        {
            role: "system",
            content:
                "You are a support assistant of an online shop. Use the tool to look up order statuses. Answer briefly in the user's language.",
        },
        { role: "user", content: question },
    ];

    const first = await ollama.chat({ model: MODEL, messages, tools });
    messages.push(first.message);

    if (!first.message.tool_calls?.length) {
        return clean(first.message.content);
    }

    for (const call of first.message.tool_calls) {
        const result = getOrderStatus(String(call.function.arguments.orderId));
        messages.push({ role: "tool", tool_name: call.function.name, content: result });
    }

    const second = await ollama.chat({ model: MODEL, messages, tools });
    return clean(second.message.content);
}

const bot = new Bot(token);

bot.command("start", (ctx) =>
    ctx.reply("Привет! Спроси про заказ, например: какой статус у заказа 1001?")
);

bot.on("message:text", async (ctx) => {
    await ctx.replyWithChatAction("typing");
    try {
        await ctx.reply(await answer(ctx.message.text));
    } catch (e) {
        console.error(e);
        await ctx.reply("Что-то пошло не так, попробуй ещё раз.");
    }
});

bot.start();
console.log("Бот запущен. Остановить: Ctrl+C");