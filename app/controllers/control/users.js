import schedule from "node-schedule"
import {exec} from "child_process"
import fs from "fs";
import path from "path"
import { backupsPath } from "../../helpers/data.js";


let myIniFileUse = `--defaults-extra-file="C:\\ProgramData\\MySQL\\MySQL Server 8.0\\my.ini"`

/**
 * Sets up regular backuping of database;
 */
export function setUpDBBackuping(){
    const time = "14 16 * * *"; // min hour day month weekday
    schedule.scheduleJob(time,backupDBOnce)
}

/**
 * Bacups database once using mysqldump and gzip for compression
 */

export function backupDBOnce(){
    let timestamp = new Date().toISOString().replace(/\..+$/g,"").replace(/\.|\:/g,"-");
    let filePath = path.join(backupsPath,`backup_${timestamp}.sql.gz`);

    let dumpDatabase = `mysqldump ${myIniFileUse} --single-transaction --quick ${process.env.DB_DATABASE} | gzip > ${filePath}`;

    exec(dumpDatabase,(err,stdout,stderr)=>{
        if(stderr){
            console.log(stderr)
        } 
        if(err){
            throw err;
        }
    }) 

}

export function retrieveBackup(fileName){
    let retrieveDatabase = `gunzip -c -k ${fileName} | mysql  `;
    
    exec(retrieveDatabase,(err,stdout,stderr)=>{
        if(stderr){
            throw stderr;
        }
        if(err){
            throw err;
        }
    })
}