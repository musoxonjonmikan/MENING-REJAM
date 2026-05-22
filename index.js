import { bot } from "./bot.js";
import { connectDB } from "./db.js";

(async () => {
  try {
    await connectDB();
    console.log("MongoDB connected");

    bot.launch();
    console.log("Bot running...");
  } catch (err) {
    console.error("FATAL ERROR:", err);
  }
})();
