process.env['NODE_TLS_REJECT_UNAUTHORIZED'] = '1';
import './config.js';
import './api.js';
import {createRequire} from 'module';
import path, {join} from 'path';
import {fileURLToPath, pathToFileURL} from 'url';
import {platform} from 'process';
import * as ws from 'ws';
import {readdirSync, statSync, unlinkSync, existsSync, readFileSync, rmSync, watch} from 'fs';
import yargs from 'yargs';
import {spawn} from 'child_process';
import lodash from 'lodash';
import chalk from 'chalk';
import syntaxerror from 'syntax-error';
import {tmpdir} from 'os';
import {format} from 'util';
import P from 'pino';
import pino from 'pino';
import Pino from 'pino';
import {Boom} from '@hapi/boom';
import {makeWASocket, protoType, serialize} from './lib/simple.js';
import {Low, JSONFile} from 'lowdb';
import {mongoDB, mongoDBV2} from './lib/mongoDB.js';
import store from './lib/store.js';
const {proto} = (await import('@whiskeysockets/baileys')).default;
const {DisconnectReason, useMultiFileAuthState, fetchLatestBaileysVersion, makeCacheableSignalKeyStore, jidNormalizedUser, Browsers} = await import('@whiskeysockets/baileys');
import NodeCache from 'node-cache';
const {CONNECTING} = ws;
const {chain} = lodash;
const PORT = process.env.PORT || process.env.SERVER_PORT || 3000;
protoType();
serialize();
global.__filename = function filename(pathURL = import.meta.url, rmPrefix = platform !== 'win32') {
  return rmPrefix ? /file:\/\/\//.test(pathURL) ? fileURLToPath(pathURL) : pathURL : pathToFileURL(pathURL).toString();
}; global.__dirname = function dirname(pathURL) {
  return path.dirname(global.__filename(pathURL, true));
}; global.__require = function require(dir = import.meta.url) {
  return createRequire(dir);
};
global.API = (name, path = '/', query = {}, apikeyqueryname) => (name in global.APIs ? global.APIs[name] : name) + path + (query || apikeyqueryname ? '?' + new URLSearchParams(Object.entries({...query, ...(apikeyqueryname ? {[apikeyqueryname]: global.APIKeys[name in global.APIs ? global.APIs[name] : name]} : {})})) : '');
global.timestamp = {start: new Date};
global.videoList = [];
global.videoListXXX = [];
const __dirname = global.__dirname(import.meta.url);
global.opts = new Object(yargs(process.argv.slice(2)).exitProcess(false).parse());
global.prefix = new RegExp('^[' + (opts['prefix'] || '*/i!#$%+£¢€¥^°=¶∆×÷π√✓©®:;?&.\\-.@').replace(/[|\\{}()[\]^$+*?.\-\^]/g, '\\$&') + ']');
global.db = new Low(/https?:\/\//.test(opts['db'] || '') ? new cloudDBAdapter(opts['db']) : new JSONFile(`${opts._[0] ? opts._[0] + '_' : ''}database.json`));
global.DATABASE = global.db;
global.loadDatabase = async function loadDatabase() {
  if (global.db.READ) {
    return new Promise((resolve) => setInterval(async function() {
      if (!global.db.READ) {
        clearInterval(this);
        resolve(global.db.data == null ? global.loadDatabase() : global.db.data);
      }
    }, 1 * 1000));
  }
  if (global.db.data !== null) return;
  global.db.READ = true;
  await global.db.read().catch(console.error);
  global.db.READ = null;
  global.db.data = {users: {}, chats: {}, stats: {}, msgs: {}, sticker: {}, settings: {}, ...(global.db.data || {})};
  global.db.chain = chain(global.db.data);
};
loadDatabase();
global.chatgpt = new Low(new JSONFile(path.join(__dirname, '/db/chatgpt.json')));
global.loadChatgptDB = async function loadChatgptDB() {
  if (global.chatgpt.READ) {
    return new Promise((resolve) => setInterval(async function() {
      if (!global.chatgpt.READ) {
        clearInterval(this);
        resolve(global.chatgpt.data === null ? global.loadChatgptDB() : global.chatgpt.data);
      }
    }, 1 * 1000));
  }
  if (global.chatgpt.data !== null) return;
  global.chatgpt.READ = true;
  await global.chatgpt.read().catch(console.error);
  global.chatgpt.READ = null;
  global.chatgpt.data = {users: {}, ...(global.chatgpt.data || {})};
  global.chatgpt.chain = lodash.chain(global.chatgpt.data);
};
loadChatgptDB();
global.authFile = `bobizasession`;
const {state, saveState, saveCreds} = await useMultiFileAuthState(global.authFile);
const msgRetryCounterMap = {};
const msgRetryCounterCache = new NodeCache()
const {version} = await fetchLatestBaileysVersion();
let phoneNumber = process.env.BOT_NUMBER || process.env.PAIRING_NUMBER || global.pairingNumber || global.botnumber || global.info?.pairingNumber || '967737650994'
const pairingCode = process.argv.includes("code") || process.argv.includes("--pairing-code") || !!phoneNumber
const useMobile = process.argv.includes("--mobile")
let pairingRequested = false;
async function requestCode() {
  if (pairingRequested || conn.authState.creds.registered) return;
  pairingRequested = true;
  let numeroTelefono = String(phoneNumber).replace(/[^0-9]/g, '');
  console.log(chalk.bgBlack(chalk.greenBright(`Pairing Number: ${numeroTelefono}`)));
  try {
    let codigo = await conn.requestPairingCode(numeroTelefono);
    codigo = codigo?.match(/.{1,4}/g)?.join("-") || codigo;
    console.log(chalk.black(chalk.bgGreen(`Your pairing code: `)), chalk.black(chalk.white(codigo)));
  } catch (e) {
    pairingRequested = false;
    console.log(chalk.bgBlack(chalk.redBright(`Failed to get pairing code: ${e.message}`)));
  }
}
async function connectionUpdate(update) {
  const {connection, lastDisconnect, isNewLogin, qr} = update;
  global.stopped = connection;
  if (isNewLogin) conn.isInit = true;
  if (global.db.data == null) loadDatabase();
  let reason = new Boom(lastDisconnect?.error)?.output?.statusCode;
  console.log('CONNECTION UPDATE:', connection, 'reason:', reason, 'registered:', conn.authState.creds.registered, 'qr:', !!qr);
  if (qr && pairingCode && !conn.authState.creds.registered) setTimeout(requestCode, 2000);
  if (connection === 'open') {
    global.timestamp.connect = new Date();
    console.log(chalk.yellow('[🌟] Connected successfully.'));
  }
  if (connection === 'close') {
    if (reason === DisconnectReason.restartRequired || (reason === DisconnectReason.badSession && conn.authState.creds.registered)) {
        console.log('RESTARTING PROCESS TO LOAD SAVED SESSION...');
        await saveCreds().catch(() => {});
        setTimeout(() => process.exit(0), 1000);
    } else if (reason === DisconnectReason.loggedOut || reason === DisconnectReason.badSession) {
        console.log(`[ ⚠ ] Session closed reason ${reason}, delete ${global.authFile} and scan again.`);
    } else if (reason === DisconnectReason.connectionReplaced) {
        console.log(`[ ⚠ ] Connection replaced, another session opened.`);
    } else {
        console.log(`[ ⚠ ] Connection closed reason ${reason}, reconnecting...`);
        if (global.reloadHandler) await global.reloadHandler(true).catch(console.error);
    }
  }
}
const connectionOptions = {
        logger: pino({ level: 'silent' }),
        printQRInTerminal: !pairingCode,
        mobile: useMobile,
        browser: Browsers.ubuntu('Chrome'),
        auth: {
            creds: state.creds,
            keys: makeCacheableSignalKeyStore(state.keys, Pino({ level: "fatal" }).child({ level: "fatal" })),
        },
        markOnlineOnConnect: true,
        generateHighQualityLinkPreview: true,
        getMessage: async (clave) => {
            let jid = jidNormalizedUser(clave.remoteJid)
            let msg = await store.loadMessage(jid, clave.id)
            return msg?.message || undefined
        },
        msgRetryCounterCache,
        msgRetryCounterMap,
        defaultQueryTimeoutMs: 60000,
        version
};
global.conn = makeWASocket(connectionOptions);
console.log('REGISTERED AT START:', conn.authState.creds.registered);
conn.connectionUpdate = connectionUpdate;
conn.ev.on('connection.update', conn.connectionUpdate);
conn.ev.on('creds.update', async () => {
  console.log('CREDS UPDATE registered:', conn.authState.creds.registered, 'me:', conn.authState.creds.me?.id);
  await saveCreds();
});
setTimeout(() => { if (pairingCode && !conn.authState.creds.registered) requestCode(); }, 10000);
conn.isInit = false;
conn.well = false;
await new Promise(resolve => setTimeout(resolve, 500));
conn.logger.info(`[ 😁 ] Charging...\n`);
if (!opts['test']) {
  if (global.db) {
    setInterval(async () => {
      if (global.db.data) await global.db.write();
      if (opts['autocleartmp'] && (global.support || {}).find) {
        const tmpPaths = [tmpdir(), join(__dirname, 'tmp'), join(__dirname, 'jadibts')];
        for (const filename of tmpPaths) spawn('find', [filename, '-amin', '3', '-type', 'f', '-delete']);
      }
    }, 30 * 1000);
  }
}
if (process.env.PORT || opts['server']) {
  (await import('./server.js')).default(global.conn, PORT);
}
function clearTmp() {
  const tmp = [join(__dirname, './tmp')];
  const filename = [];
  tmp.forEach((dirname) => {
    if (!existsSync(dirname)) return;
    readdirSync(dirname).forEach((file) => filename.push(join(dirname, file)));
  });
  return filename.map((file) => {
    const stats = statSync(file);
    if (stats.isFile() && (Date.now() - stats.mtimeMs >= 1000 * 60 * 3)) return unlinkSync(file);
    return false;
  });
}
process.on('uncaughtException', console.error);
process.on('unhandledRejection', (reason) => {
  if (reason && reason.name === 'SessionError') return;
  console.error(reason);
});
let isInit = true;
let handler = await import('./handler.js');
global.reloadHandler = async function(restatConn) {
  try {
    const Handler = await import(`./handler.js?update=${Date.now()}`);
    if (Object.keys(Handler || {}).length) handler = Handler;
  } catch (e) {
    console.error('Failed to load handler:', e);
  }
  if (restatConn) {
    const oldChats = global.conn.chats;
    try { global.conn.ws.close(); } catch { }
    conn.ev.removeAllListeners();
    global.conn = makeWASocket(connectionOptions, {chats: oldChats});
    conn.ev.on('creds.update', async () => {
      console.log('CREDS UPDATE registered:', conn.authState.creds.registered, 'me:', conn.authState.creds.me?.id);
      await saveCreds();
    });
    isInit = true;
  }
  if (conn.messageUpsertListener) conn.ev.off('messages.upsert', conn.messageUpsertListener);
  else if (conn.handler) conn.ev.off('messages.upsert', conn.handler);
  if (conn.participantsUpdate) conn.ev.off('group-participants.update', conn.participantsUpdate);
  if (conn.groupsUpdate) conn.ev.off('groups.update', conn.groupsUpdate);
  if (conn.onDelete) conn.ev.off('message.delete', conn.onDelete);
  if (conn.onCall) conn.ev.off('call', conn.onCall);
  if (conn.connectionUpdate) conn.ev.off('connection.update', conn.connectionUpdate);
  conn.welcome = '👋 ¡Welcome/to!\n@user';
  conn.bye = '👋 ¡See you later!\n@user';
  conn.spromote = '*[ ℹ️ ] @user تمت ترقيته إلى المسؤول.*';
  conn.sdemote = '*[ ℹ️ ] @user تم تخفيض رتبته من المسؤول.*';
  conn.sDesc = '*[ ℹ️ ] تم تعديل وصف المجموعة.*';
  conn.sSubject = '*[ ℹ️ ] تم تغيير اسم المجموعة.*';
  conn.sIcon = '*[ ℹ️ ] تم تغيير صورة ملف تعريف المجموعة.*';
  conn.sRevoke = '*[ ℹ️ ] تمت إعادة تعيين رابط دعوة المجموعة.*';
  conn.handler = handler.handler.bind(global.conn);
  conn.participantsUpdate = handler.participantsUpdate.bind(global.conn);
  conn.groupsUpdate = handler.groupsUpdate.bind(global.conn);
  conn.onDelete = handler.deleteUpdate.bind(global.conn);
  conn.onCall = handler.callUpdate.bind(global.conn);
  conn.connectionUpdate = connectionUpdate.bind(global.conn);
  conn.messageUpsertListener = async (update) => {
    console.log('📩 MESSAGE RECEIVED:', update.messages?.length, update.type);
    try {
      await conn.handler(update);
    } catch (error) {
      console.error('❌ HANDLER ERROR:', error);
    }
  };
  conn.ev.on('messages.upsert', conn.messageUpsertListener);
  conn.ev.on('group-participants.update', conn.participantsUpdate);
  conn.ev.on('groups.update', conn.groupsUpdate);
  conn.ev.on('message.delete', conn.onDelete);
  conn.ev.on('call', conn.onCall);
  conn.ev.on('connection.update', conn.connectionUpdate);
  isInit = false;
  return true;
};
const pluginFolder = global.__dirname(join(__dirname, './plugins/index'));
const pluginFilter = (filename) => /\.js$/.test(filename);
global.plugins = {};
async function filesInit() {
  for (const filename of readdirSync(pluginFolder).filter(pluginFilter)) {
    try {
      const file = global.__filename(join(pluginFolder, filename));
      const module = await import(file);
      global.plugins[filename] = module.default || module;
    } catch (e) {
      console.error('PLUGIN ERROR:', filename, e);
      delete global.plugins[filename];
    }
  }
}
filesInit().then((_) => console.log('PLUGINS LOADED:', Object.keys(global.plugins).length)).catch(console.error);
setTimeout(() => console.log('PLUGINS AFTER 15s:', Object.keys(global.plugins).length), 15000);
global.reload = async (_ev, filename) => {
  if (pluginFilter(filename)) {
    const dir = global.__filename(join(pluginFolder, filename), true);
    if (filename in global.plugins) {
      if (existsSync(dir)) conn.logger.info(` updated plugin - '${filename}'`);
      else {
        conn.logger.warn(`deleted plugin - '${filename}'`);
        return delete global.plugins[filename];
      }
    } else conn.logger.info(`new plugin - '${filename}'`);
    const err = syntaxerror(readFileSync(dir), filename, {
      sourceType: 'module',
      allowAwaitOutsideFunction: true,
    });
    if (err) conn.logger.error(`syntax error while loading '${filename}'\n${format(err)}`);
    else {
      try {
        const module = (await import(`${global.__filename(dir)}?update=${Date.now()}`));
        global.plugins[filename] = module.default || module;
      } catch (e) {
        conn.logger.error(`error require plugin '${filename}\n${format(e)}'`);
      } finally {
        global.plugins = Object.fromEntries(Object.entries(global.plugins).sort(([a], [b]) => a.localeCompare(b)));
      }
    }
  }
};
Object.freeze(global.reload);
watch(pluginFolder, global.reload);
await global.reloadHandler();
console.log('HANDLER READY');
async function _quickTest() {
  const test = await Promise.all([
    spawn('ffmpeg'),
    spawn('ffprobe'),
    spawn('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-filter_complex', 'color', '-frames:v', '1', '-f', 'webp', '-']),
    spawn('convert'),
    spawn('magick'),
    spawn('gm'),
    spawn('find', ['--version']),
  ].map((p) => {
    return Promise.race([
      new Promise((resolve) => { p.on('close', (code) => { resolve(code !== 127); }); }),
      new Promise((resolve) => { p.on('error', (_) => resolve(false)); })]);
  }));
  const [ffmpeg, ffprobe, ffmpegWebp, convert, magick, gm, find] = test;
  const s = global.support = {ffmpeg, ffprobe, ffmpegWebp, convert, magick, gm, find};
  Object.freeze(global.support);
}
setInterval(async () => {
  if (stopped === 'close' || !conn || !conn.user) return;
  const a = await clearTmp();
}, 180000);
setInterval(async () => {
  if (stopped === 'close' || !conn || !conn.user) return;
  const _uptime = process.uptime() * 1000;
  const uptime = clockString(_uptime);
  const bio = ` بوت حماية جروبات المطور الجنرال: ${uptime}`;
  await conn.updateProfileStatus(bio).catch((_) => _);
}, 60000);
function clockString(ms) {
  const d = isNaN(ms) ? '--' : Math.floor(ms / 86400000);
  const h = isNaN(ms) ? '--' : Math.floor(ms / 3600000) % 24;
  const m = isNaN(ms) ? '--' : Math.floor(ms / 60000) % 60;
  const s = isNaN(ms) ? '--' : Math.floor(ms / 1000) % 60;
  return [d, 'd ️', h, 'h ', m, 'm ', s, 's '].map((v) => v.toString().padStart(2, 0)).join('');
}
_quickTest().catch(console.error);
