
import {watchFile, unwatchFile} from 'fs';
import chalk from 'chalk';
import {fileURLToPath} from 'url';
import fs from 'fs';
import * as cheerio from 'cheerio';
import fetch from 'node-fetch';
import axios from 'axios';
import moment from 'moment-timezone';

// رقم واتساب الذي تريد ربط البوت به
// غيّر الرقم عند الحاجة، مع مفتاح الدولة وبدون علامة +
global.pairingNumber = '967776050874';

global.owner = [
  ['994402338490', 'بوت الجنرال١²', true],
  ['967714460424', 'بوت الجنرال١²', true],
  ['994402338490', 'بوت الجنرال١²', true],
  ['967776050874', 'بوت الجنرال١²', true],
  ['967776050874', 'بوت الجنرال١²', true],
  ['967776050874', 'بوت الجنرال١²', true],
  ['967776050874', 'بوت الجنرال١²', true],
  ['967776050874', 'بوت الجنرال١² ', false],
  ['967776050874'],
  ['967776050874'],
  ['967776050874'],
  ['967776050874'],
  ['967776050874'],
  ['967776050874'],
  ['967776050874'],
  ['967776050874'],
  ['967776050874']
];

global.suittag = ['994402338490'];
global.prems = ['967714460424'];

global.packname = '亗『بوت الجنرال١²』亗';
global.author = 'ミلاتسرق حقوقي 彡';
global.wm = '亗『بوت الجنرال١²』亗';
global.igfg = 'ミخذ يقبيح彡';
global.wait = '  ❛ ━━･❪ بوت الجنرال١² ❫ ･━━ ❜ \n جاري تلبية طلبكم تابع صاحب البوت في الانستغرام \ninstagram.com/r_e_nn2\nانضم الى مجموعتي على الواتساب فيها أنشر الميزات الجديدة في البوت \nhttps://chat.whatsapp.com/J1nuh4EXABFFtAy7zKdJFU';

global.imagen1 = fs.readFileSync('./Menu2.jpg');
global.imagen2 = fs.readFileSync('./src/nuevobot.jpg');
global.imagen3 = fs.readFileSync('./src/Pre Bot Publi.png');
global.imagen4 = fs.readFileSync('./Menu.png');

global.mods = [];

//********Tiempo***************
global.d = new Date(new Date + 3600000);
global.locale = 'en';
global.dia = d.toLocaleDateString(locale, { weekday: 'long' });
global.fecha = d.toLocaleDateString('es', { day: 'numeric', month: 'numeric', year: 'numeric' });
global.mes = d.toLocaleDateString('es', { month: 'long' });
global.año = d.toLocaleDateString('es', { year: 'numeric' });
global.tiempo = d.toLocaleString('en-US', { hour: 'numeric', minute: 'numeric', second: 'numeric', hour12: true });
//*****************************

global.wm2 = `▸ ${dia} ${fecha}\n▸ 𝚃𝚑𝚎 𝙼𝚢𝚜𝚝𝚒𝚌 - 𝙱𝚘𝚝`;
global.gt = '★𝚃𝚑𝚎 𝙼𝚢𝚜𝚝𝚒𝚌 - 𝙱𝚘𝚝★';
global.mysticbot = '★𝚃𝚑𝚎 𝙼𝚢𝚜𝚝𝚒𝚌 - 𝙱𝚘𝚝★';
global.md = 'https://github.com/BrunoSobrino/TheMystic-Bot-MD';
global.mysticbot = 'https://github.com/BrunoSobrino/TheMystic-Bot-MD';
global.waitt = '*[❗] Ƈᴀʀɢᴀɴᴅᴏ, ᴀɢᴜᴀʀᴅᴇ ᴜɴ ᴍᴏᴍᴇɴᴛᴏ...*';
global.waittt = '*[❗] Ƈᴀʀɢᴀɴᴅᴏ, ᴀɢᴜᴀʀᴅᴇ ᴜɴ ᴍᴏᴍᴇɴᴛᴏ...*';
global.waitttt = '*[❗] Ƈᴀʀɢᴀɴᴅᴏ, ᴀɢᴜᴀʀᴅᴇ ᴜɴ ᴍᴏᴍᴇɴᴛᴏ...*';
global.nomorown = '5219993404349';
global.pdoc = ['application/vnd.openxmlformats-officedocument.presentationml.presentation', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/vnd.ms-excel', 'application/msword', 'application/pdf', 'text/rtf'];

global.cmenut = '❖––––––『';
global.cmenub = '┊✦ ';
global.cmenuf = '╰━═┅═━––––––๑\n';
global.cmenua = '\n⌕ ❙❘❙❙❘❙❚❙❘❙❙❚❙❘❙❘❙❚❙❘❙❙❚❙❘❙❙❘❙❚❙❘ ⌕\n     ';
global.dmenut = '*❖─┅──┅〈*';
global.dmenub = '*┊»*';
global.dmenub2 = '*┊*';
global.dmenuf = '*╰┅────────┅✦*';
global.htjava = '⫹⫺';
global.htki = '*⭑•̩̩͙⊱•••• ☪*';
global.htka = '*☪ ••••̩̩͙⊰•⭑*';
global.comienzo = '• • ◕◕════';
global.fin = '════◕◕ • •';

global.botdate = `⫹⫺ Date :  ${moment.tz('America/Los_Angeles').format('DD/MM/YY')}`;
global.bottime = `𝗧 𝗜 𝗠 𝗘 : ${moment.tz('America/Los_Angeles').format('HH:mm:ss')}`;

global.fgif = {
  key: { participant: '0@s.whatsapp.net' },
  message: {
    videoMessage: {
      title: wm,
      h: `Hmm`,
      seconds: '999999999',
      gifPlayback: 'true',
      caption: bottime,
      jpegThumbnail: fs.readFileSync('./Menu.png')
    }
  }
};

global.multiplier = 99;

//*************************

let file = fileURLToPath(import.meta.url);
watchFile(file, () => {
  unwatchFile(file);
  console.log(chalk.redBright("Update 'config.js'"));
  import(`${file}?update=${Date.now()}`);
});
