import ytdl from 'ytdl-core';
import yts from 'yt-search';
import fs from 'fs';
import { pipeline } from 'stream';
import { promisify } from 'util';
import os from 'os';

const streamPipeline = promisify(pipeline);

const handler = async (m, { conn, command, text, usedPrefix }) => {
  if (!text) throw `*❗ اكتب اسم الفيديو بعد الأمر مثل:*\n${usedPrefix}${command} اية الكرسي`;

  let search = await yts(text);
  let vid = search.videos[Math.floor(Math.random() * search.videos.length)];
  if (!vid) throw '❌ لم يتم العثور على فيديو، حاول باسم مختلف.';

  let { title, thumbnail, timestamp, views, ago, url } = vid;
  let caption = `*❖───┊ 🎥 يوتيوب ┊───❖*
❏ العنوان: ${title}
❐ المدة: ${timestamp}
❑ المشاهدات: ${views}
❒ منذ: ${ago}
❒ الرابط: ${url}`;

  await conn.sendMessage(m.chat, { image: { url: thumbnail }, caption }, { quoted: m });

  const tmpDir = os.tmpdir();
  const filePath = `${tmpDir}/${title}.mp4`;

  const videoStream = ytdl(url, {
    quality: '18' // جودة 360p mp4 (الأكثر دعمًا وإرسالًا بسهولة)
  });

  const writableStream = fs.createWriteStream(filePath);
  await streamPipeline(videoStream, writableStream);

  await conn.sendMessage(m.chat, {
    video: { url: filePath },
    caption: `📥 تم تحميل الفيديو: ${title}`,
    mimetype: 'video/mp4'
  }, { quoted: m });

  fs.unlink(filePath, (err) => {
    if (err) console.error(`❌ لم يتم حذف الملف المؤقت: ${err}`);
  });
};

handler.help = ['شغل'];
handler.tags = ['downloader'];
handler.command = /^شغل$/i;
handler.exp = 0;
handler.diamond = false;

export default handler;