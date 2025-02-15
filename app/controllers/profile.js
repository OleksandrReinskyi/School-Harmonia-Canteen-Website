import { invalidPasswordError, successMessage } from "../helpers/ErrorMessages.js";
import { findUser } from "../models/sqlmodels.js";
import { generateHashedPassword } from "../services/profile.js";
import pool from "../api/connectDB.js"
/**
 * Pretty self-explanatory, ain't it, fella?
 */

export async function getView(req,res){ 
    res.render("Profile.ejs",res.locals.info);
}




const TextUserType = ["pupil","teacher","admin"] // precisely 0 for pupil, 1 for teacher, 2 for admin

/**
 * Checks if such a user is in database and changes its password if so, and doesn't change if not.
 */

export async function changePasword(req,res){
    let info = res.locals.info
    let message;
    let userType = TextUserType[info.user_type-1];

    const chagePasswordQuery = `
    UPDATE ${userType} SET _password = ? WHERE id = ?;`

    let {oldPassword,newPassword} = req.body;

    let user = await findUser(info.login,oldPassword,info.user_type);

    if(user){
        let hashedPassword = await generateHashedPassword(newPassword);
        await pool.query(chagePasswordQuery,[hashedPassword,info.id])
        res.statusCode = 200;
        message = successMessage
    }else{
        res.statusCode = 404;
        message = invalidPasswordError.message
    }
    res.send(message)
}