import pool from "../api/connectDB.js"; 
import bcrypt from "bcrypt"
import { idOfNotPrivileged, SQLTables } from "../helpers/data.js";
import { snapshotsQuery } from "./sqlqueries.js";

/**
 * Returns user data if it is present in database
 * 
 * @param {String} login 
 * @param {String} password 
 * @param {Integer} type 
 * @returns {Array||Null}
 
*/

export async function checkPasswordByLogin(login,password){ 

    let rows;
    for await(let i of Object.keys(SQLTables)){
        [rows] = await pool.query(`
            SELECT * FROM ${i} WHERE _login = ?;`
            ,[login]);

        if(rows.length != 0){
            rows[0].table = i;
            break
        } 
    }
    if (rows.length > 0 && bcrypt.compareSync(password, rows[0]._password)) {
        return rows[0];
    }else{
        return null;
    }

}


export async function findUserById(id) {
    for await(let i of Object.keys(SQLTables)){
        let rows = (await pool.query(`SELECT * FROM ${i} WHERE id = ?`,[id]))[0];
        if (rows.length > 0){
            return rows[0];
        }
    }
    return null;
}

export async function findUserByLogin(login) {
    for await(let i of Object.keys(SQLTables)){
        let rows = (await pool.query(`SELECT * FROM ${i} WHERE _login = ?`,[login]))[0];
        if (rows.length > 0){
            return rows[0];
        }
    }
    return null;
}

/**
 * Checks if the teacher is present in DB
 * @param {String} name - full name of the teacher
 * @returns 
 */

export async function checkTeacherByName(name) {
    let rows = await pool.query(`SELECT * FROM teacher WHERE _name=?;`,[name]);

    if(rows[0][0]){
        return rows[0][0];
    }
    
    return false;
}

/**
 * Checks if this pupil is present in DB
 * @param {String} id - the string of personal record 
 * @returns 
 */

export async function checkPupilById(id){
    let rows = await pool.query(`SELECT * FROM pupil WHERE id=?;`,[id]);

    if(rows[0][0]){
        return rows[0][0];
    }
    return false;
}


/**
 * Checks if there's already an order in database with following parameters:
 * @param {Number} day 
 * @param {Number} month 
 * @param {Number} year 
 * @param {Number} user_id 
 * @returns {boolean}
 */

export async function checkOrderByParams(day,month,year,user_id) {
    let order = (await pool.query("SELECT * FROM `order` WHERE _day = ? AND _month = ? AND _year = ? AND user_id = ?",[day,month,year,user_id]))[0][0];

    if(order){
        return true;
    }
    return false;
}

/**
 * Generates hashed password.
 * @param {String} password 
 * @returns 
 */

export async function generateHashedPassword(password){
    let salt = await bcrypt.genSalt(10);
    return await bcrypt.hash(password,salt);
} 


/*
select price that was snapshotted at the date of menu (for past menus) or the current price (for future menus)
*/ 
export async function getMenuPrice(day,month,year){
    let snapshottedPrice = (await pool.query(snapshotsQuery,[day,month,year]))[0][0]?.prices;
    
    if(snapshottedPrice){
        return JSON.parse(snapshottedPrice)[idOfNotPrivileged]
    }else{
        let val =  (await pool.query(`SELECT price FROM privilege WHERE id = ?`,[idOfNotPrivileged]))[0][0].price
        return val;
    }
}

export async function getPrivilegeSnapshot(day,month,year){
    let snapshot = (await pool.query(snapshotsQuery,[day,month,year]))[0][0]?.prices;
    let data = {};
    if(!snapshot){
        let current = (await pool.query("SELECT * FROM privilege;"))[0] ;
        for(let i of current){
            data[i.id] = i.price;
        }

    }else{
        data = JSON.parse(snapshot);
    }
    return data;
}