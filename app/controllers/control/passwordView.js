import pool from "../../api/connectDB.js";
import { invalidPasswordError, userNotFoundError } from "../../helpers/ErrorMessages.js";
import { findUserById } from "../../models/sqlmodels.js";
import bcrypt from "bcrypt";


export async function getPassword(req,res,next) {

    let adminID = res.locals.info.id;
    let adminPass = req.body.adminPass;

    let adminPassCheck = await findUserById(adminID,adminPass,"admin");

    if(!adminPassCheck){
        res.status(invalidPasswordError.code).send(invalidPasswordError.message);
        return;
    }

    let tableName = req.body.type;

    let rows = (await pool.query(`SELECT _password FROM ${tableName} WHERE id = ?`,[id]))[0][0];
    
    if(!rows){
        res.status(userNotFoundError.code).send(userNotFoundError.message);
        return;
    }

    res.status(200).send(`Пароль: ${rows._password}`);
    
}