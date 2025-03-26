import pool from "./../../api/connectDB.js"
import { checkPupilById, checkTeacherByName, generateHashedPassword } from "../../models/sqlmodels.js"
import { addStudents, addTeachers, allClasses, classDeleteQuery, classInsertQuery, classUpdateQuery, deleteStudents, deleteTeachers, privilegeDeleteQuery, privilegeInsertQuery, privilegeUpdateQuery, shiftDeleteQuery, shiftInsertQuery, shiftUpdateQuery, updateStudentPrivilege, updateStudents, updateTeachers } from "../../models/sqlqueries.js"
import { shiftNotFoundError, successMessage, unforseenError, userNotFoundError } from "../../helpers/ErrorMessages.js"
import { createLogin, createPassword } from "../../services/control/users.js"
import { idOfNotPrivileged } from "../../helpers/data.js"

export async function getView(req,res,next){
    let privileges = (await pool.query("SELECT * FROM privilege;"))[0];
    let classes = (await pool.query(allClasses))[0];
    let shifts = (await pool.query("SELECT * FROM shift"))[0];
    res.render("Admin/usersControl.ejs",{data: JSON.stringify({
        privileges:privileges,
        classes:classes,
        shifts:shifts
    })})
}


/**
 * Creates logins and passwords for every student, based on object from client [id,name,class] and inserts them into DB. Sends back the report containing created logins and passwords
 */
export async function pupilsAdd(req,res,next){
    let data = req.body;
    let report = {};
    for await (let pupil of data) {
        if(await checkPupilById(pupil.id)){
            continue
        }

        let classObj = (await pool.query("SELECT id FROM class WHERE _name=?",[pupil.class]))[0][0];

        let pupilData;

        if(!classObj){
            pupilData = {"Помилка":formatObjectNotFoundMessage("учень",pupil.name,"клас",pupil.class)};
        }else{
            let login = createLogin(pupil.name,pupil.id);
            let notHashed = createPassword();
            let password = await generateHashedPassword(notHashed);
    
            await pool.query(addStudents,[pupil.id,pupil.name,login,password,classObj.id]);
    
            pupilData = {
                "Логін":login,
                "Пароль":notHashed
            }

        }

        if(report[pupil.class]){
            report[pupil.class][pupil.name] = pupilData
        }else{
            report[pupil.class] = {[pupil.name]:pupilData} 
        }

    }
    res.status(successMessage.code).send(JSON.stringify(report));
}

/**
 * Deletes students. Expects data in format [id]
 */

export async function pupilsDelete(req,res,next) {
    let data = req.body;
    let message = "Видалені наступні учні: "
    for await(let pupil of data){
        let pupilFromDB = await checkPupilById(pupil.id)
        if(!pupilFromDB){
            message += "\n" + formatObjectNotFoundMessage("учень", pupil.name,"учень",pupil.name)
        }else{
            await pool.query(deleteStudents,[pupil.id]);
            message += `\n${pupilFromDB._name}`
        }
        

    }
    res.status(successMessage.code).send(message)
}

/**
 * Updates students. Expects data in format [id,className]
 */

export async function pupilsUpdate(req,res,next) {
    let data = req.body;
    let message = "Внесені наступні зміни: "
    for await(let pupil of data){
        let pupilFromDB = await checkPupilById(pupil.id)
        if(!(pupilFromDB)){
            message += "\n"+ formatObjectNotFoundMessage("учень", pupil.id,"учень",pupil.id)
        }else{
            let classObj = (await pool.query("SELECT id FROM class WHERE _name=?",[pupil.class]))[0][0];
        
            if(!classObj){
                message += "\n" + formatObjectNotFoundMessage("учень",pupilFromDB.name,"клас",pupil.class)
            }else{
                await pool.query(updateStudents,[classObj.id,pupil.id]);
                message += `\n ${pupil.name}: ${pupil.class}`
            }
        }


    }
    res.status(successMessage.code).send(message)
}

export async function pupilChangePrivilege(req,res,next) {
    let data = req.body;
    let pupilFromDB = await checkPupilById(data.id);
    let message;
    if(!pupilFromDB){
        res.status(userNotFoundError.code).send(userNotFoundError.message);
        return;
    }

    let className = (await pool.query("SELECT _name FROM class WHERE id = ?",[pupilFromDB.class]))[0][0]._name;
    
    let privilegeCheck = await checkIfElementDoesntExist("SELECT * FROM privilege WHERE id = ?",data.privilege,pupilFromDB._name,"учень",data.privilege,"пільга")
    
    if(privilegeCheck){
        message = privilegeCheck
    }else{
        message = `Учень: ${pupilFromDB._name}
        Клас: ${className}
        Стара пільга: ${pupilFromDB.privileged}
        Нова пільга: ${data.privilege}`
    
        await pool.query(updateStudentPrivilege,[data.privilege,data.id])

    }
    res.status(successMessage.code).send(message);


}

/**
 * Creates logins and passwords for every teacher, based on object from client [name,class] and inserts them into DB. Sends back the report containing created logins and passwords
 */

export async function teachersAdd(req,res,next){
    let data = req.body;
    let report = {};
    for await(let teacher of data){
        if(await checkTeacherByName(teacher.name)){
            continue;
        }

        let classObj = (await pool.query("SELECT id FROM class WHERE _name=?",[teacher.class]))[0][0];

        let teacherData;

        if(!classObj){
            teacherData = {"Помилка":formatObjectNotFoundMessage("вчитель",teacher.name,"клас",teacher.class)};
        }else{
            let login = createLogin(teacher.name,null);
            let notHashed = createPassword();
            let password = await generateHashedPassword(notHashed);

            await pool.query(addTeachers,[teacher.name,login,password,classObj.id]);

            teacherData = {
                "Логін":login,
                "Пароль":notHashed
            }
        }
        
        if(report[teacher.class]){
            report[teacher.class][teacher.name] = teacherData
        }else{
            report[teacher.class] = {[teacher.name]:teacherData} 
        }
    }
    res.status(successMessage.code).send(JSON.stringify(report));
    
}


/**
 * Deletes teachers. Expects data in format [name]
 */

export async function teachersDelete(req,res,next) {
    let data = req.body;
    let message = `Видалені наступні вчителі: `;

    for await(let teacher of data){
        if(!(await checkTeacherByName(teacher.name))){
            message += "\n" + formatObjectNotFoundMessage("вчитель", teacher.name,"вчитель",teacher.name)
        }else{
            await pool.query(deleteTeachers,[teacher.name]);
            message += `\n${teacher.name}`
        }

    }
    res.status(successMessage.code).send(message)
}

/**
 * Updates teacher's class. Expects data in format [name,newClass]
 */

export async function teachersUpdate(req,res,next) {
    let data = req.body;
    let message = "Внесені наступні зміни: "
    for await(let teacher of data){
        let teacherFromDB = await checkTeacherByName(teacher.name);

        if(!(teacherFromDB)){
            message += "\n" + formatObjectNotFoundMessage("вчитель", teacher.name,"вчитель",teacher.name)
        }else {
            let classObj = (await pool.query("SELECT id FROM class WHERE _name=?",[teacher.class]))[0][0];

            if(!classObj){
                message += "\n" + formatObjectNotFoundMessage("вчитель",teacherFromDB.name,"клас",teacher.class)
            }else{
                await pool.query(updateTeachers,[classObj.id,teacher.name]);
                message += `\n${teacher.name}: ${teacher.class}`
            }
        }
    }
    res.status(successMessage.code).send(message)
}




export async function privilegeUpdate(req,res,next) {
    let data = req.body;
    for await (let i of data) {
        await pool.query(privilegeUpdateQuery,[i._name,i.price,i.color,i.id])
    }
    res.status(successMessage.code).send(successMessage.message)
}

export async function privilegeDelete(req,res,next) {
    let deleteArr = req.body;
    for await(let i of deleteArr){
        if(i == idOfNotPrivileged){ // don't delete not privileged type
            continue
        }
        await pool.query(privilegeDeleteQuery,[i])
    }
    res.status(successMessage.code).send(successMessage.message)

}

export async function privilegeInsert(req,res,next) {
    let data = req.body;
    for await (let i of data) {
        await pool.query(privilegeInsertQuery,[i.id,i._name,i.price,i.color])
    }
    res.status(successMessage.code).send(successMessage.message)
}





export async function classesUpdateInsert(req,res,next,type) {
    let query;
    if(type == "insert"){
        query = classInsertQuery;
    }else{
        query = classUpdateQuery
    }

    let data = req.body;
    let message = "";

    for await (let i of data) {   

        let shiftCheck = await checkIfElementDoesntExist("SELECT * FROM shift WHERE id = ?",i.shift_id,i._name,"клас",i.shift_id,"зміна");

        if(shiftCheck){
            message += shiftCheck;
        }else{
            await pool.query(query,[i._name,i.shift_id,i.id])

        }

    }
    res.status(successMessage.code).send(message.length != 0 ? message : successMessage.message)
}


export async function classesDelete(req,res,next) {
    let deleteArr = req.body;
    for await(let i of deleteArr){
        await pool.query(classDeleteQuery,[i])
    }
    res.status(successMessage.code).send(successMessage.message)
}






export async function shiftsDelete(req,res,next) {
    let deleteArr = req.body;
    for await(let i of deleteArr){
        await pool.query(shiftDeleteQuery,[i])
    }
    res.status(successMessage.code).send(successMessage.message)
}

export async function shiftsUpdateInsert(req,res,next, type) {
    let query;
    if(type == "insert"){
        query = shiftInsertQuery
    }else{
        query = shiftUpdateQuery
    }

    let data = req.body;
    for await (let i of data) {
        await pool.query(query,[i._name,i.id])
    }
    res.status(successMessage.code).send(successMessage.message)
}



async function checkIfElementDoesntExist(query, idOrName, nameOfEditedObject, typeOfEdited, nameOfNotFound, typeOfNotFound){
    if(!((await pool.query(query,[idOrName]))[0][0])){
        return formatObjectNotFoundMessage(typeOfEdited,nameOfEditedObject,typeOfNotFound,nameOfNotFound)
    }
    return false;
}

function formatObjectNotFoundMessage(typeOfEdited,nameOfEditedObject,typeOfNotFound,nameOfNotFound){
    return `Не було додано/видалено/змінено наступний ${typeOfEdited}: ${nameOfEditedObject}. Причина: ${typeOfNotFound} ${nameOfNotFound} не знайдено` 
}