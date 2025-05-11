import fs from "fs"
import { redirectJWT } from "../services/jwtservice.js";
import path from 'path'
import { unforseenError } from "../helpers/ErrorMessages.js";
import { getPermissions } from "../api/userPermissions.js";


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
            res.locals.info = {};
            for(let index of Object.keys(info)){ //exclude fields that give info about JWT token
                if(index!="iat" && index!="exp"){
                    res.locals.info[index] = info[index];
                }
            }
            res.locals.info.access = await getPermissions(res.locals.info.login);
            next()
        }else{ 
            return;
        }
        
    }else{
        next();
    }

}



/**
 * Checks if current user has the permission to do something
 */
export async function checkAccess(req,res,next,accessName) {
    let permissions = await getPermissions(res.locals.info.login);
    if(permissions[accessName]){
        next();
    }else{ 
        res.redirect("/login");
    }
}
  

/**
 * Makes previous function mountable as a middleware.
 */
export function checkAccessWrapper(accessName){
    return (req,res,next)=>{
        checkAccess(req,res,next,accessName);
    }
}


/**Enable search engines only on login page */
export function enableRobots(req,res,next){
    if(req.originalUrl=="/login"){
        res.locals.allowRobots = true;
    }else{
        res.locals.allowRobots = false;
    }
    next()
}