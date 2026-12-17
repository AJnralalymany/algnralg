// instagram.com/noureddine_ouafy
// الإضافة: تحميل من يوتيوب (فيديو/صوت)
// المصدر: API من www.clipto.com
// ملاحظة: استخدم الأمر `.youtube <رابط اليوتيوب>`
// خاصية من فريق Anomaki
// الإنشاء: xyzan code

import axios from 'axios'

async function ytdlid(videoUrl) {
  try {
    const res = await axios.post(
      'https://www.clipto.com/api/youtube',
      { url: videoUrl },
      {
        headers: {
          'Accept': 'application/json, text/plain, */*',
          'Content-Type': 'application/json',
          'User-Agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Mobile Safari/537.36',
          'Referer': 'https://www.clipto.com/id/media-downloader/youtube-downloader',
        },
      }
    )
    return res.data
  } catch (error) {
    return {
      error: 'فشل في جلب البيانات من واجهة البرمجة.',
      details: error.message,
    }
  }
}

let handler = async (m, { conn, args }) => {
  if (!args[0] || !args[0].includes('youtube.com') && !args[0].includes('youtu.be')) {
    throw '❌ يرجى إرسال رابط يوتيوب صحيح.\nمثال: .ytdl https://youtu.be/xyz'
  }

  m.reply('⏳ *_انـتـظـر قليـلاً , جـاري تـحـميل طـلبـك．．．_*')

  const result = await ytdlid(args[0])

  if (result.error) throw `🚫 خطأ: ${result.details}`

  if (!result || !result.medias || result.medias.length === 0) {
    throw '❌ فشل في استخراج الفيديو أو الصوت. جرّب رابطًا آخر.'
  }

  const videoInfo = result.title || 'فيديو من يوتيوب'
  const media = result.medias.find(m => m.extension === 'mp4') || result.medias[0]

  await conn.sendFile(m.chat, media.url, `ytdl.${media.extension}`, `🎬 *${videoInfo}*\n📥 التنسيق: ${media.extension.toUpperCase()}`, m)
}

handler.help = handler.command = ['فيديو2']
handler.tags = ['downloader']
handler.limit = true

export default handler