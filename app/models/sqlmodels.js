import pool from "../api/connectDB.js"; 
import bcrypt from "bcrypt"
import { SQLUserType } from "../helpers/data.js";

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
    for await(let i of Object.keys(SQLUserType)){
        [rows] = await pool.query(`
            SELECT * FROM ${i} WHERE _login = ?;`
            ,[login]);

        if(rows.length != 0){
            rows[0].user_type = SQLUserType[i];
            break
        } 
    }
    if (rows.length > 0 && bcrypt.compareSync(password, rows[0]._password)) {
        return rows[0];
    }else{
        return null;
    }

}