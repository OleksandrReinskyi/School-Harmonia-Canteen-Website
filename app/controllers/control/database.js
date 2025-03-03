import {exec} from "child_process"
import path from "path"
import fs from "fs"

import { backupsPath } from "../../helpers/data.js";
import { formatBackupDate, logBackup } from "../../services/control/database.js";
import { successMessage } from "../../helpers/ErrorMessages.js";
import { myIniFileUse } from "../../helpers/data.js";




/**
 * Retrieves certain backup, chosen by user 
 */

export function retrieveBackup(req,res,next){
    let fileName = path.join(backupsPath,req.body.filename);
    
    let retrieveDatabase = `gzip -d -c -k ${fileName} | mysql ${myIniFileUse} ${process.env.DB_DATABASE}`;

    exec(retrieveDatabase,logBackup);

    res.status(successMessage.code).send(successMessage.message)
    
}





export function getView(req,res,next){
    let databaseDir = fs.readdirSync(backupsPath);
    res.render("Admin/DatabaseControl.ejs",{data:JSON.stringify(databaseDir),formatDate:formatBackupDate})
}