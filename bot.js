import { Telegraf, Markup } from "telegraf";
import { config } from "./config.js";
import { User } from "./models/User.js";

export const bot = new Telegraf(config.botToken);

// ---------------- START ----------------
bot.start(async (ctx) => {
  const id = ctx.from.id;
  const name = ctx.from.first_name;

  let user = await User.findOne({ userId: id });

  if (!user) {
    const ref = ctx.startPayload?.replace("ref_", "");
    user = await User.create({
      userId: id,
      firstName: name,
      referredBy: ref ? Number(ref) : null
    });

    if (ref) {
      await User.updateOne(
        { userId: ref },
        { $inc: { referrals: 1 } }
      );
    }
  }

  return ctx.reply(
    `🔥 Xush kelibsiz, ${name}!\n\n🎉 Konkursga qo‘shilish uchun kanallarga a’zo bo‘ling:`,
    Markup.inlineKeyboard([
      [Markup.button.url("📢 @vaelux", "https://t.me/vaelux")],
      [Markup.button.url("📘 Multilevel", "https://t.me/+WuxE-3AVX_VmOGY6")],
      [Markup.button.url("📊 Matematika", "https://t.me/+U3Re7CPYy7U2NmRi")],
      [Markup.button.callback("✅ Tekshirish", "check")]
    ])
  );
});

// ---------------- CHECK ----------------
bot.action("check", async (ctx) => {
  const user = await User.findOne({ userId: ctx.from.id });

  if (!user) return;

  if (user.referrals < config.requiredReferrals) {
    return ctx.reply(
      `⚠ Sizda hali yetarli referral yo‘q!\n📊 ${user.referrals}/${config.requiredReferrals}`
    );
  }

  const link = `https://t.me/vaelux_bot?start=ref_${ctx.from.id}`;

  return ctx.reply(
    `🎉 Tasdiqlandi!\n\n🔗 Sizning referral linkingiz:\n${link}\n\n👥 5 ta do‘st chaqiring va reward oling!`
  );
});

// ---------------- REWARD MENU ----------------
bot.hears(/ref_/, async (ctx) => {
  const user = await User.findOne({ userId: ctx.from.id });

  if (user.referrals < config.requiredReferrals) return;

  if (user.rewarded && user.referrals < 10) {
    return ctx.reply("⚠ Siz allaqachon reward olgansiz. 10 referral kerak!");
  }

  return ctx.reply(
    "🎁 TANLANG:",
    Markup.inlineKeyboard([
      Markup.button.callback("🧮 Matematika", "math"),
      Markup.button.callback("🇬🇧 English", "english")
    ])
  );
});

// ---------------- REWARD HANDLER ----------------
async function sendInvite(ctx, chatId) {
  const link = await ctx.telegram.createChatInviteLink(chatId, {
    member_limit: 1
  });

  return ctx.reply(`🔗 Sizning maxsus linkingiz:\n${link.invite_link}`);
}

bot.action("math", async (ctx) => {
  const user = await User.findOne({ userId: ctx.from.id });

  if (!user || user.referrals < config.requiredReferrals)
    return ctx.reply("❌ Yetarli referral yo‘q");

  if (user.rewarded && user.lastRewardType === "math")
    return ctx.reply("⚠ Siz allaqachon olgansiz");

  user.rewarded = true;
  user.lastRewardType = "math";
  await user.save();

  return sendInvite(ctx, config.channels.math);
});

bot.action("english", async (ctx) => {
  const user = await User.findOne({ userId: ctx.from.id });

  if (!user || user.referrals < config.requiredReferrals)
    return ctx.reply("❌ Yetarli referral yo‘q");

  if (user.rewarded && user.lastRewardType === "english")
    return ctx.reply("⚠ Siz allaqachon olgansiz");

  user.rewarded = true;
  user.lastRewardType = "english";
  await user.save();

  return sendInvite(ctx, config.channels.english);
});

// ---------------- ADMIN PANEL ----------------
bot.command("panel", (ctx) => {
  if (ctx.from.id !== config.adminId) return;

  return ctx.reply(
    "⚙ ADMIN PANEL",
    Markup.keyboard([
      ["/user", "/xabar"],
    ]).resize()
  );
});

bot.command("user", async (ctx) => {
  if (ctx.from.id !== config.adminId) return;

  const count = await User.countDocuments();
  ctx.reply(`👥 Jami userlar: ${count}`);
});

bot.command("xabar", async (ctx) => {
  if (ctx.from.id !== config.adminId) return;

  const text = ctx.message.text.replace("/xabar", "");

  const users = await User.find();
  for (const u of users) {
    try {
      await ctx.telegram.sendMessage(u.userId, `📢 ${text}`);
    } catch {}
  }

  ctx.reply("✅ Xabar yuborildi");
});