import "dotenv/config";
import { bot } from "./bot.js";
import { connectDB } from "./db.js";

await connectDB();

bot.launch();
console.log("Bot running...");