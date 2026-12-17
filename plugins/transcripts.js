import axios from "axios";

async function youtubeTranscript(videoId) {
  try {
    const response = await axios.get(`https://youtubetranscript.com/api/transcript/${videoId}`);
    if (!response.data || !Array.isArray(response.data)) {
      throw new Error("لم يتم العثور على تفريغ");
    }

    // دمج المقاطع في نص واحد
    const fullTranscript = response.data.map(segment => segment.text).join(" ");
    return fullTranscript;
  } catch (error) {
    console.error("خطأ أثناء استخراج التفريغ:", error);
    throw new Error("❌ حدث خطأ أثناء استخراج النص من الفيديو.");
  }
}

const handler = async (m, { conn, args }) => {
  const text = args.join(" ") || m.quoted?.text || m.quoted?.caption;
  if (!text) return m.reply(`❗ أرسل رابط فيديو يوتيوب للحصول على تفريغ النص.\n\nمثال:\n*.اختصار* https://www.youtube.com/watch?v=dQw4w9WgXcQ`);

  const match = text.match(/(?:https?:\/\/)?(?:www\.)?(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
  if (!match) return m.reply("⚠️ رابط اليوتيوب غير صالح!");

  const videoId = match[1];

  try {
    m.reply("⏳ جارٍ استخراج التفريغ...");
    const transcript = await youtubeTranscript(videoId);
    m.reply(`📝 تفريغ الفيديو:\n\n${transcript}`);
  } catch (err) {
    m.reply(err.message);
  }
};

handler.help = ["اختصار"];
handler.tags = ["ai"];
handler.command = /^اختصار$/i;

export default handler;