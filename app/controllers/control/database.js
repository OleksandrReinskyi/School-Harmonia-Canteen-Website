import {exec} from "child_process"
import path from "path"
import fs from "fs"

import { backupsPath } from "../../helpers/data.js";
import { backupDBOnce, formatBackupDate, logBackup } from "../../services/control/database.js";
import { backupError, successMessage } from "../../helpers/ErrorMessages.js";



/**
 * Retrieves certain backup, chosen by user 
 */

export function retrieveBackup(req,res,next){
    let fileName = "\""+path.join(backupsPath,req.body.filename)+"\"";
    
    let retrieveDatabase = `gzip -d -c -k ${fileName} | mysql --defaults-extra-file="${process.env.DB_INIFILEPATH}" ${process.env.DB_DATABASE}`;


    exec(retrieveDatabase,(err,stdout,stderr)=>{
        logBackup(err,stdout,stderr,`RESTORE ${fileName}`); 
        if(stderr || err){
            res.status(backupError.code).send(backupError.message);
            return
        }
        res.status(successMessage.code).send(successMessage.message);
    });

    
} 





export function getView(req,res,next){
    let databaseDir = fs.readdirSync(backupsPath).reverse();
    res.render("Admin/DatabaseControl.ejs",{data:JSON.stringify(databaseDir),formatDate:formatBackupDate})
}


export async function backupDB(req,res,next){

    await backupDBOnce(res);
}