import fs from "fs"
import { verifyJWT, redirectJWT } from "../services/jwtservice.js";
import path from 'path'
import { accessError, unforseenError } from "../helpers/ErrorMessages.js";
import pool from "../api/connectDB.js"


/**
 * Logs async errors in logs/errorlog.txt file;
 */

let errorId = 0;

export function errorLogger(err, req, res, next){
    let date = new Date();
    let fullUrl = req.protocol + '://' + req.get('host') + req.originalUrl;
    let requestData = `METHOD: ${req.method}, URL: ${fullUrl} `
    let errorData = `\n\n\n ${errorId++}: ${date.toDateString()} ${date.getHours()}:${date.getMinutes()} \n ${requestData} \n ${err.stack}`
    
    console.error(err.stack)
    
    fs.appendFileSync(path.join(process.cwd(),"logs/ServerErrorLog.txt"),errorData)

    res.status(unforseenError.code).send(unforseenError.message + "\nКод помилки: " + errorId);
};



/**
 * Redirects user to login page if the isn't logged in. (req.cookies)
 */

export async function redirectMiddleware(req,res,next){
    if(req.originalUrl != "/login"){
        let info = await redirectJWT(req,res,"/login");
        if(info != null){
            res.locals.info  = info;
            next()
        }else{
            return;
        }
        
    }else{
        next();
    }

}

export async function requestAccessMiddleware(req,res,next) {
    verifyJWT(req.cookies.token).then(async (data)=>{
        let userType = data.user_type;
        let query = "SELECT * FROM user_type WHERE id = ?";
        res.locals.access = (await pool.query(query,[userType]))[0][0];
        next()
    }).catch((err)=>{
        if(err.name === "TokenExpiredError" || err.name === "JsonWebTokenError"){
            next()
        }else{
            next(err)
        }
    })
}


export async function checkAccess(req,res,next,accessName) {
    if(res.locals.access[accessName]){
        next();
    }else{ 
        res.redirect("/login");
    }
}
  
export function checkAccessWrapper(accessName){
    return (req,res,next)=>{
        checkAccess(req,res,next,accessName);
    }
}