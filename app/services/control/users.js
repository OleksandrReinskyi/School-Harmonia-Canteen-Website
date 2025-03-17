import { passwordStr, transliterationObj } from "../../helpers/data.js"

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