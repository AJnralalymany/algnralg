
import YT from '../lib/ytdll.js';
import { validateURL } from 'ytdl-core';

let handler = async (m, { conn, args, usedPrefix, command }) => {
  if (!args[0]) throw `*[❗] أدخل رابط يوتيوب للتحميل*\n\n*مثال:*\n*${usedPrefix + command}* https://www.youtube.com/watch?v=example`;
  if (!validateURL(args[0])) throw '*[❗] رابط يوتيوب غير صالح*';
  
  try {
    m.reply('*⌛ جاري التحميل...*\n\n*انتظر قليلاً*');
    
    const { meta, path: filePath } = await YT.mp3(args[0]);
    const caption = `
*🎵 تم التحميل بنجاح*

*📌 العنوان:* ${meta.title}
*👤 القناة:* ${meta.channel}
*⏱️ المدة:* ${meta.seconds} ثواني
*👁️ المشاهدات:* ${meta.views}
    `.trim();
    
    await conn.sendFile(m.chat, filePath, `${meta.title}.mp3`, caption, m);
  } catch (e) {
    m.reply('*[❗] حدث خطأ أثناء التحميل*\n\n*حاول مرة أخرى لاحقاً*');
    console.error(e);
  }
};

handler.help = ['ytmp3 <url>'];
handler.tags = ['downloader'];
handler.command = /^yt(a|mp3)$/i;

export default handler;
