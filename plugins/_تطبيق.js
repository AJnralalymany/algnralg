import { search, download } from 'aptoide-scraper';

const handler = async (m, { conn, usedPrefix: prefix, command, text }) => {
  if (!text) throw '*[❗] الرجاء إدخال اسم التطبيق الذي تريد البحث عنه.*';

  try {
    const searchA = await search(text);

    if (!searchA || searchA.length === 0)
      throw '*[❗] لم يتم العثور على أي نتائج، جرّب اسم مختلف أو تحقق من الإملاء.*';

    const data5 = await download(searchA[0].id);

    let response = `
📲 *تحميل من Aptoide* 📲

• 📌 *الاسم:* ${data5.name}
• 📦 *الحزمة:* ${data5.package}
• 🕒 *آخر تحديث:* ${data5.lastup}
• 📥 *الحجم:* ${data5.size}
`.trim();

    await conn.sendMessage(m.chat, {
      image: { url: data5.icon },
      caption: response
    }, { quoted: m });

    if (data5.size.includes('GB') || parseFloat(data5.size.replace(' MB', '')) > 999) {
      return await conn.sendMessage(m.chat, {
        text: '*[ ⛔ ] الملف كبير جداً ولا يمكن إرساله عبر البوت.*'
      }, { quoted: m });
    }

    await conn.sendMessage(m.chat, {
      document: { url: data5.dllink },
      mimetype: 'application/vnd.android.package-archive',
      fileName: `${data5.name}.apk`
    }, { quoted: m });

  } catch (err) {
    console.error(err);
    throw typeof err === 'string' ? err : '*[❗] حصل خطأ أثناء البحث أو التنزيل.*';
  }
};

handler.command = /^(apk|تطبيق|برنامج)$/i;
export default handler;