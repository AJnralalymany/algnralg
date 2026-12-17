let mutedUsers = {};

let handler = async (m, { conn, isAdmin, isBotAdmin, command }) => {

if (!m.isGroup) return m.reply('❌ هذا الأمر يعمل في المجموعات فقط.');

if (!isAdmin) return m.reply('❌ هذا الأمر للمشرفين فقط.');

if (!isBotAdmin) return m.reply('❌ يجب أن يكون البوت مشرف.');

let user = m.mentionedJid[0] || (m.quoted ? m.quoted.sender : null);

if (!user) return m.reply('⚠️ قم بعمل منشن للعضو.');

if (!mutedUsers[m.chat]) mutedUsers[m.chat] = [];

if (command === 'mute') {

mutedUsers[m.chat].push(user);

return m.reply('🔇 تم كتم العضو.');

}

if (command === 'unmute') {

mutedUsers[m.chat] = mutedUsers[m.chat].filter(u => u !== user);

return m.reply('🔊 تم إلغاء كتم العضو.');

}

};

handler.command = ['mute','unmute'];

export default handler;

export { mutedUsers };