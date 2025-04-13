import { invalidPasswordError, successMessage } from "../helpers/ErrorMessages.js";
import { findUser } from "../models/sqlmodels.js";
import { generateHashedPassword } from "../models/sqlmodels.js";
import pool from "../api/connectDB.js"
/**
 * Pretty self-explanatory, ain't it, fella?
 */

export async function getView(req,res){ 
    res.render("Profile.ejs",res.locals.info);
}



/**
 * Checks if such a user is in database and changes its password if so, and doesn't change if not.
 */

export async function changePasword(req,res){
    let info = res.locals.info
    let message;



    let {oldPassword,newPassword} = req.body;

    let user = await findUser(info.login,oldPassword);

    if(user){
        console.log(user)
        const chagePasswordQuery = `
        UPDATE ${user.table} SET _password = ? WHERE id = ?;`
        let hashedPassword = await generateHashedPassword(newPassword);
        await pool.query(chagePasswordQuery,[hashedPassword,info.id])
        res.statusCode = successMessage.code;
        message = successMessage.message
    }else{
        res.statusCode = invalidPasswordError.code;
        message = invalidPasswordError.message
    }
    res.send(message)
}