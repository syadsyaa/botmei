import { loadBotModule } from "./load-module.ts";
const chokidar = (await import('chokidar')).default;
const chalk = (await import('chalk')).default
const path = (await import('node:path')).default
const fs = (await import('node:fs')).default

const conf = fol[3] + 'config.json'
const db = fol[5]
let config = JSON.parse(fs.readFileSync(conf))
let keys = Object.keys(config)

let onreload = false;

export default 
async function detector({ Exp, store }) {
    /*!-======[ Helpers Update detector ]======-!*/
    const watcherHelpers = chokidar.watch(fol[1] + '**/*.js', {
        ignored: /(^|[\/\\])\../,
        persistent: true
    });

    watcherHelpers.on('change', (filePath) => {
        const fileName = path.basename(filePath);
        console.log(chalk.yellow(`File changed: ${fol[1] + fileName}`));

        if (onreload) return;
        onreload = true;
        setTimeout(async () => {
            try {
                    Data.helper = (await loadBotModule(`${fol[1]}client.js`, true)).default;
                    Data.In = (await loadBotModule(`${fol[1]}interactive.js`, true)).default;
                    Data.utils = (await loadBotModule(`${fol[1]}utils.js`, true)).default;
                    Data.reaction = (await loadBotModule(`${fol[1]}reaction.js`, true)).default;
                    Data.EventEmitter = (await loadBotModule(`${fol[1]}events.js`, true)).default
                    Data.stubTypeMsg = (await loadBotModule(`${fol[1]}stubTypeMsg.js`, true)).default
                    Data.initialize = (await loadBotModule(`${fol[1]}initialize.js`, true)).default
                    Data.initialize({ Exp, store })
                console.log(chalk.green(`Helper ${fileName} reloaded successfully!`));
            } catch (error) {
                console.error(chalk.red(`Error reloading ${fileName}:`, error));
            }
            onreload = false;
        }, 1000);
    });

    /*!-======[ Events Update Detector ]======-!*/
    const watcherEvents = chokidar.watch(fol[7], {
        ignored: /(^|[\/\\])\../,
        persistent: true
    });

    watcherEvents.on('change', (filePath) => {
        const fileName = path.basename(filePath);
        console.log(chalk.yellow(`File changed: ${fol[7] + fileName}`));

        if (onreload) return;
        onreload = true;
        setTimeout(async () => {
            try {
                await Data?.ev?.reloadEventHandlers();
                console.log(chalk.green('Event handlers reloaded successfully!'));
            } catch (error) {
                console.error(chalk.red('Error reloading event handlers:', error));
            }
            onreload = false;
        }, 2000);
    })
    
    watcherEvents.on('unlink', (filePath) => {
      console.log(`File telah dihapus: ${filePath}`);
        const fileName = path.basename(filePath);
        console.log(chalk.yellow(`File delete ${fol[7] + fileName}`))
        let keyEv = Object.keys(Data.events)
        for(let i of keyEv){
            let { eventFile } = Data.events[i]
            let fileEv = eventFile.includes("?") ? eventFile.split("?")[0] : eventFile
            if(fileName == fileEv) {
              delete Data.events[i]
              console.log(chalk.red(`[ EVENT RELOAD ] => ${i}`))
            }
        }
    });
    
    const watcherLocale = chokidar.watch(fol[9] + locale + '/**/*.js', {
        ignored: /(^|[\/\\])\../,
        persistent: true
    });

    watcherLocale.on('change', async(filePath) => {
        const fileName = path.basename(filePath);
            console.log(chalk.yellow(`File changed: ${fol[9] +locale+ "/" + fileName}`));
            await loadBotModule(fol[9] + locale + "/" + fileName, true)
            return
    })
    
    /*!-======[ Auto Update ]======-!*/
    setInterval(async() => {
      for(let i of keys){
        config[i] = global[i]
      }
      await fs.writeFileSync(conf, JSON.stringify(config, null, 2));
      await fs.writeFileSync(fol[6] + 'users.json', JSON.stringify(Data.users, null, 2))
      await fs.writeFileSync(db + 'preferences.json', JSON.stringify(Data.preferences, null, 2))
      await fs.writeFileSync(db + 'badwords.json', JSON.stringify(Data.badwords, null, 2))
      await fs.writeFileSync(db + 'links.json', JSON.stringify(Data.links, null, 2))
      await fs.writeFileSync(db + 'audio.json', JSON.stringify(Data.audio, null, 2))
      await fs.writeFileSync(db + 'fquoted.json', JSON.stringify(Data.fquoted, null, 2))
    }, 15000)

}
