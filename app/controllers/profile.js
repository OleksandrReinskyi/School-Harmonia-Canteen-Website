import { invalidPasswordError, successMessage, userNotFoundError } from "../helpers/ErrorMessages.js";
import { checkPasswordByLogin } from "../models/sqlmodels.js";
import { generateHashedPassword } from "../models/sqlmodels.js";
import pool from "../api/connectDB.js"


const passwordLength = 8;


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

    if(newPassword.trim().length < passwordLength){
        res.status(400).send(`Пароль повинен мати щонайменше ${passwordLength} символів!`);
        return;
    }

    let user = await checkPasswordByLogin(info.login,oldPassword);

    if(user){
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


/**
 * Resets password for pupil
 */

export async function changePupilsPassword(req,res) {

    let {login,teacherPassword,newPupilPassword} = req.body;

    if(newPupilPassword.trim().length < passwordLength){
        res.status(400).send(`Пароль повинен мати щонайменше ${passwordLength} символів!`);
        return;
    }

    if(!(await checkPasswordByLogin(res.locals.info.login,teacherPassword))){
        res.status(invalidPasswordError.code).send(invalidPasswordError.message);
        return;
    }

    let checkPupilByLoginQuery = "SELECT * FROM pupil WHERE _login=? AND class = ?";
    let pupilInfo = (await pool.query(checkPupilByLoginQuery,[login,res.locals.info.class_tutor]))[0][0];
    if(!pupilInfo){
        res.status(userNotFoundError.code).send(userNotFoundError.message);
        return;
    }

    let hashedPass = await generateHashedPassword(newPupilPassword);
    let updatePupilsPassword = `UPDATE pupil SET _password=? WHERE id = ?;`;
    await pool.query(updatePupilsPassword,[hashedPass,pupilInfo.id]);

    res.status(successMessage.code).send(successMessage.message);

}


