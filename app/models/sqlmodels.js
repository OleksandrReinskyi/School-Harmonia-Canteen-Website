import pool from "../api/connectDB.js"; 
import bcrypt from "bcrypt"
import { SQLTables } from "../helpers/data.js";

/**
 * Returns user data if it is present in database
 * 
 * @param {String} login 
 * @param {String} password 
 * @param {Integer} type 
 * @returns {Array||Null}
 
*/

export async function findUser(login,password){ 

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
 * Generates hashed password.
 * @param {String} password 
 * @returns 
 */

export async function generateHashedPassword(password){
    let salt = await bcrypt.genSalt(10);
    return await bcrypt.hash(password,salt);
} 


