import path  from "path";
import fs from "fs";
import schedule from "node-schedule"
import {exec} from "child_process"

import { backupsPath } from "../../helpers/data.js";
import { myIniFileUse } from "../../helpers/data.js";
/**
 * Logs info about backup and retrieval operations into logs/backupLog
 */

export function logBackup(err,stdout,stderr){
    let date = new Date().toISOString();
    let log = `\n\n\n[${date}] \nResult: ${stdout} \nError: `;
    if(stderr){
        console.error(stderr)
        log += stderr;         
    }
    if(err){
        console.error(err)
        log += err.message;
    }
    fs.appendFileSync(path.join(process.cwd(),"logs/backupLog.txt"),log);
}


/**
 * Returns formated date of a backup from a timestapm in ukrainian format
 * @param {String} timestapm 
 * @returns 
 */
export function formatBackupDate(timestapm){
    return new Date(Number(timestapm.replace("backup_","").replace(".sql.gz",""))).toLocaleString("uk",{timeZone:"EET"});
}

/**
 * Sets up regular backuping of database;
 */
export function setUpDBBackuping(){
    const time = "10 9 * * *"; // min hour day month weekday
    schedule.scheduleJob(time,backupDBOnce)
}


/**
 * Backups database once using mysqldump and gzip for compression
 */

export function backupDBOnce(){
    let timestamp = Date.now()
    let filePath = path.join(backupsPath,`backup_${timestamp}.sql.gz`);

    let dumpDatabase = `mysqldump ${myIniFileUse} --single-transaction --quick ${process.env.DB_DATABASE} | gzip > ${filePath}`;

    exec(dumpDatabase,logBackup)

} 


export function deleteOldBackups(){
    let databaseDir = fs.readdirSync(backupsPath);
    
}