import { passwordStr, transliterationObj } from "../../helpers/data.js"
import pool from "../../api/connectDB.js"

/**
 * Create a random password with 8 number of digits
 */

export function createPassword(){
    let length = 8;
    let password = "";
    for(let i = 0;i<length;i++){
        let char = passwordStr[Math.floor(Math.random()*passwordStr.length)]
        password+=char;
    }
    return password;
}

/**
 * Creates a login based on fullname and personal record id (if present) 
 * @param {String} name - fullname
 * @param {String} id - personal record (for pupils)
 * @returns 
 */
export function createLogin(name,id){
    let nameStr = name.replace(/\s+/g," ").split(" ");

    let surname = nameStr[0];
    let firstName = nameStr[1]
    let fatherName = nameStr[2];

    let login = transliterate(surname)+transliterate(firstName[0])+transliterate(fatherName[0]);

    if(id){
        login += id.replace(/^.?\#/g,"");
    }
    return login
    
}

/**
 * Transliterates Ukrainian to English
 * @param {String} str 
 * @returns 
 */

export function transliterate(str){
    return str.split("").map((item)=>{return transliterationObj[item]}).join("");
}

/**
 * Returns an error message if some object in a role of foreign key in SQL table does not exist 
 */

export async function checkIfElementDoesntExist(query, idOrName, nameOfEditedObject, typeOfEdited, nameOfNotFound, typeOfNotFound){
    if(!((await pool.query(query,[idOrName]))[0][0])){
        return formatObjectNotFoundMessage(typeOfEdited,nameOfEditedObject,typeOfNotFound,nameOfNotFound)
    }
    return false;
}

/**
 * Formats the error message when some object is not found.
 */

export function formatObjectNotFoundMessage(typeOfEdited,nameOfEditedObject,typeOfNotFound,nameOfNotFound){
    return `Не було додано/видалено/змінено наступний ${typeOfEdited}: ${nameOfEditedObject}. Причина: ${typeOfNotFound} ${nameOfNotFound} не знайдено` 
}