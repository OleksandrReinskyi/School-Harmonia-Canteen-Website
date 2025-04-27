import path  from "path";
import fs from "fs";
import schedule from "node-schedule"
import {exec} from "child_process"
import pool from "../../api/connectDB.js"
import os from "os"
import { backupsPath } from "../../helpers/data.js";
import { insertSnapshot } from "../../models/sqlqueries.js";
import { backupError, successMessage } from "../../helpers/ErrorMessages.js";

const backupLifespanDays = 7;
const regularBackupingDate = "20 9 * * 1-5";

const regularClearDateFirstSemester = "0 0 2 1 *";
const regularClearDateSecondSemester = "0 0 2 6 *";

const regularSnapshottingDate = "0 23 * * *";

/**
 * Logs info about backup and retrieval operations into logs/backupLog
 */

export function logBackup(err,stdout,stderr,type){
    let date = new Date().toLocaleString("uk",{timeZone:"EET"});
    let log = `\n\n\n[${date}] - ${type} \nResult: ${stdout} \nError: `;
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
    schedule.scheduleJob(regularBackupingDate,backupDBOnce)
}

/**
 * Sets up regular deletion of all rows in tables
 */

export function setUpDBClearing(){
    schedule.scheduleJob(regularClearDateSecondSemester,clearDatabase)

}


export async function setUpSnapshots(){
    schedule.scheduleJob(regularSnapshottingDate,createPrivilegeSnapshots);
}


/**
 * Deletes all rows in tables and logs result
 */

export async function clearDatabase(){
    const tables = ["order","menu","prices_snapshots"];
    for await(let table of tables){
       await pool.query(`DELETE FROM \`${table}\` WHERE 1 = 1;`,[]);
    }
    
    logBackup(null,"",null,"CLEAR");
}

/**
 * Backups database once using mysqldump and gzip for compression
 */

export async function backupDBOnce(res){
    let timestamp = Date.now()
    let filePath = path.join(backupsPath,`backup_${timestamp}.sql.gz`);

    let dumpDatabase;

    let definerRemoveCommand = "sed -E 's/DEFINER[ ]*=[ ]*[^*]*\*/\*/g' " //removes definer statements in MYSQL dump file so any user can restore a backup

    if(os.type()=="Linux"){
        dumpDatabase = `mysqldump  --defaults-extra-file="${process.env.DB_INIFILEPATH}" --single-transaction --quick --column-statistics=0 ${process.env.DB_DATABASE} | ${definerRemoveCommand} | gzip > ${filePath}`;
    }else{
        dumpDatabase = `mysqldump  --defaults-extra-file="${process.env.DB_INIFILEPATH}" --single-transaction --quick --column-statistics=0 ${process.env.DB_DATABASE} | gzip > ${filePath}`;;
    }
 

    // Other methods to handle errors are not working.
    await exec(dumpDatabase,(err,stdout,stderr)=>{
        logBackup(err,stdout,stderr,`BACKUP ${filePath}`); 
        if(res){ //eg. if the backup is not automated
            if(stderr || err){
                res.status(backupError.code).send(backupError.message);
                return
            }
            res.status(successMessage.code).send(successMessage.message);
        }



    })
    deleteOldBackups();
    

} 
 
/**
 * Deletes backups that are older than 7 days.
 */
export function deleteOldBackups(){
    let databaseDir = fs.readdirSync(backupsPath);
    for (const i of databaseDir) {
        let stringDate = Number(i.replace(/(backup_)|(\.sql\.gz)/g,""))
        let now = Date.now();
        let differenceInDays = Math.floor((now - stringDate)/(1000*60*60*24))

        if(differenceInDays>=backupLifespanDays){
            fs.unlink(path.join(backupsPath,i),(err)=>{
                logBackup(err,null,null,`DELETE ${i}`)
            })
        }
    }
}


/**
 * Create a snapshot of privileges prices state.
 */

export async function createPrivilegeSnapshots(){
    let currentPrivileges = (await pool.query("SELECT * FROM privilege"))[0];
    let date = new Date();

    let dbObject = {};
    for(let privilege of currentPrivileges){
        dbObject[privilege.id] = privilege.price;
    }

    await pool.query(insertSnapshot,[JSON.stringify(dbObject),date.getDate(),date.getMonth(),date.getFullYear()]);

}