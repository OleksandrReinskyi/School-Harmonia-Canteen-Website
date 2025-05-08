import {  findUserByLogin } from "../models/sqlmodels.js";
import pool from "./connectDB.js"

const permissionsCache = new Map();

/**
 * Stores permissions for each user in object so that they are not available in JWT token and there's no need to request them from DB each time we want to check them.
 */

export async function getPermissions(userLogin) {
    
    if(permissionsCache.has(userLogin)) return permissionsCache.get(userLogin);

    let userInfo =  await findUserByLogin(userLogin);
    if(!userInfo) return null;

    const permissions = (await pool.query("SELECT * FROM user_type WHERE id = ?",[userInfo.user_type]))[0][0];

    permissionsCache.set(userLogin,permissions);
    setTimeout(function(){
        permissionsCache.delete(userLogin);
    },30*60*1000) //clear after 30 minutes
    
    return permissions;
}   
