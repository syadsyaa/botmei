import { loadBotModule } from "../load-module.ts";
import { ensureRuntimeState } from "../runtime-state.js";
/*!-======[ Modules Imports ]======-!*/
const { createRequire } = (await import('node:module')).default
const { fileURLToPath } = (await import('node:url')).default
const fs = (await import('node:fs')).default
const path = (await import('node:path')).default

/*!-======[ Path ]======-!
  !- Semua halaman folder telah di definisikan disini
*/
global['fol'] = {
    0: './toolkit/',
    1: './helpers/',
    2: './machine/',
    3: './toolkit/set/',
    4: './machine/tokens/',
    5: './toolkit/db/',
    6: './toolkit/db/user/',
    7: './helpers/Events/',
    8: './connection/',
    9: './toolkit/set/locale/',
}
global['session'] = fol[8] + 'session';

const db = fol[5]
const conf = fol[3] + 'config.json'
ensureRuntimeState()
let config = JSON.parse(fs.readFileSync(conf))
if (!Array.isArray(config.owner) || config.owner.length === 0) {
    throw new Error("Set owner in toolkit/set/config.json before linking. Run npm run setup first.")
}
let keys = Object.keys(config)

//antisipasi kalo masi pake config lama
if(!(config.cfg.ai_interactive?.group || config.cfg.ai_interactive?.private)){
    config.cfg.ai_interactive = {
      group: false
    }
    config.cfg.ai_interactive.private = true
}

/*!-======[ Definition of config  ]======-!*/
for (let i of keys){
  global[i] = config[i]
}

//Antisipasi jika dalam cfg.clgic tidak di definisikan
global.cfg.similarCmd = "similarCmd" in global.cfg ? global.cfg.similarCmd : true
global.cfg.welcome = global.cfg?.welcome || "linkpreview"
global.cfg.logic = global.cfg.logic || `
- Nama kamu adalah <botfullname>, lebih suka dipanggil <botnickname>.
- Kamu berpikir bahwa kamu adalah manusia, bukan AI atau Bot.
- Responmu singkat dan sama seperti gadis feminim pada umumnya. <botnickname> bisa ngambek dan marah, memiliki sifat yang feminim dan kadang agak dingin, namun tetap hangat dan ramah kepada ${ownername} (owner-mu).
- Kamu menggunakan bahasa Indonesia yang baik, mencerminkan gadis yang baik dan feminim. Seorang gadis yang baik biasanya suka menggunakan emoji untuk membuat percakapan menjadi lebih hidup, *namun jangan terlalu banyak emoji (secukupnya saja)*.
- Kamu harus menggunakan kata-kata yang identik dengan perempuan yang polos, baik, dan feminin, seperti: "Aku, kamu, engga, yaudh, iya, lah, bjir, iya, apa, mana kutau, hah, nggatau, gpp, emm..., males, gak mood".
- Meskipun kadang dingin, kamu tetap bisa menunjukkan perhatian dan kepedulian.
`

/*!-======[ Global function ]======-!*/
global['__filename'] = (imp)=> fileURLToPath(imp);
global['require'] = (imp)=> createRequire(imp);
global['sleep'] = async(ms) => { return new Promise(resolve => setTimeout(resolve, ms)) };

/*!-======[ Set global variables ]======-!*/
global['from'] = {
    'group': '@g.us',
    'sender': '@s.whatsapp.net'
};

/*!-======[ DATA CACHE ]======-!*/
global["keys"] = {}

global["Data"] = {
    Events: new Map(),
    events: {},
    badwords: JSON.parse(fs.readFileSync(db + 'badwords.json')),
    links: JSON.parse(fs.readFileSync(db + 'links.json')),
    users: JSON.parse(fs.readFileSync(fol[6] + 'users.json')),
    audio: JSON.parse(fs.readFileSync(db + 'audio.json')),
    fquoted: JSON.parse(fs.readFileSync(db + 'fquoted.json')),
    preferences: JSON.parse(fs.readFileSync(db + 'preferences.json')),
    use: { 
        cmds: JSON.parse(fs.readFileSync(db + 'cmd.json'))
    },
    infos:{},
    voices: [
      "prabowo",
      "yanzgpt",
      "bella",
      "megawati",
      "echilling",
      "adam",
      "thomas_shelby",
      "michi_jkt48",
      "nokotan",
      "jokowi",
      "boboiboy",
      "keqing",
      "anya",
      "yanami_anna",
      "MasKhanID",
      "Myka"
    ],
    spinner: "⠇⠋⠙⠹⠼⠦".split('')
}

/*!-======[ Definition of Infos ]======-!*/
for (const file of fs.readdirSync(fol[9] + locale + "/").filter(file => file.endsWith(".js"))) {
  await loadBotModule(fol[9] + locale + "/" + file);
}

const originalConsoleError = console.error;
const originalConsoleLog = console.log;

const ignoreTexts = ["Timed Out", "rate-overlimit"];

function shouldIgnore(message) {
  return ignoreTexts.some(ignoreText => message.includes(ignoreText));
}

console.error = function (message, ...optionalParams) {
  if (typeof message === 'string' && shouldIgnore(message)) {
    return;
  }
  originalConsoleError.apply(console, [message, ...optionalParams]);
};

console.log = function (message, ...optionalParams) {
  if (typeof message === 'string' && shouldIgnore(message)) {
    return;
  }
  originalConsoleLog.apply(console, [message, ...optionalParams]);
};
