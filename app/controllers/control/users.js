import pool from "./../../api/connectDB.js"
import { checkPupilById, checkTeacherByName, generateHashedPassword } from "../../models/sqlmodels.js"
import { addStudents, addTeachers, allClasses, classDeleteQuery, classInsertQuery, classUpdateQuery, deleteStudents, deleteTeachers, privilegeDeleteQuery, privilegeInsertQuery, privilegeUpdateQuery, shiftDeleteQuery, shiftInsertQuery, updateStudentPrivilege, updateStudents, updateTeachers } from "../../models/sqlqueries.js"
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

        let login = createLogin(pupil.name,pupil.id);
        let notHashed = createPassword();
        let password = await generateHashedPassword(notHashed);

        let classId = (await pool.query("SELECT id FROM class WHERE _name=?",[pupil.class]))[0][0].id;

        await pool.query(addStudents,[pupil.id,pupil.name,login,password,classId]);

        let pupilData = {
            "Логін":login,
            "Пароль":notHashed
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
            continue;
        }
        
        await pool.query(deleteStudents,[pupil.id]);
        message += `\n${pupilFromDB._name}`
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
        if(!(await checkPupilById(pupil.id))){
            continue;
        }
        let classId = (await pool.query("SELECT id FROM class WHERE _name=?",[pupil.class]))[0][0].id;
        
        await pool.query(updateStudents,[classId,pupil.id]);
        message += `\n ${pupil.name}: ${pupil.class}`
    }
    res.status(successMessage.code).send(message)
}

export async function pupilChangePrivilege(req,res,next) {
    let data = req.body;
    let pupilFromDB = await checkPupilById(data.id);
    if(!pupilFromDB){
        res.status(userNotFoundError.code).send(userNotFoundError.message);
        return;
    }

    let className = (await pool.query("SELECT _name FROM class WHERE id = ?",[pupilFromDB.class]))[0][0]._name;

    let message = `Учень: ${pupilFromDB._name}
    Клас: ${className}
    Стара пільга: ${pupilFromDB.privileged}
    Нова пільга: ${data.privilege}`

    await pool.query(updateStudentPrivilege,[data.privilege,data.id])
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

        let login = createLogin(teacher.name,null);
        let notHashed = createPassword();
        let password = await generateHashedPassword(notHashed);

        let classId = (await pool.query("SELECT id FROM class WHERE _name=?",[teacher.class]))[0][0].id;
        
        await pool.query(addTeachers,[teacher.name,login,password,classId]);

        let teacherData = {
            "Логін":login,
            "Пароль":notHashed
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

    for await(let i of data){
        if(!(await checkTeacherByName(i.name))){
            continue;
        }
        await pool.query(deleteTeachers,[i.name]);
        message += `\n${i.name}`
    }
    res.status(successMessage.code).send(message)
}

/**
 * Updates teacher's class. Expects data in format [name,newClass]
 */

export async function teachersUpdate(req,res,next) {
    let data = req.body;
    let message = "Внесені наступні зміни: "
    for await(let i of data){
        let teacherFromDB = await checkTeacherByName(i.name);
        if(!(teacherFromDB)){
            continue;
        }
        let classId = (await pool.query("SELECT id FROM class WHERE _name=?",[i.class]))[0][0].id;
        
        await pool.query(updateTeachers,[classId,i.name]);
        message += `\n${i.name}: ${i.class}`
    }
    res.status(successMessage.code).send(successMessage.message)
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


export async function classesUpdate(req,res,next) {
    let data = req.body;
    let message = "";

    for await (let i of data) {    
        checkIfElementExists() // notFoundHandling
        await pool.query(classUpdateQuery,[i._name,i.shift_id,i.id])
    }
    res.status(successMessage.code).send(message)
}


export async function classesDelete(req,res,next) {
    let deleteArr = req.body;
    for await(let i of deleteArr){
        await pool.query(classDeleteQuery,[i])
    }
    res.status(successMessage.code).send(successMessage.message)
}

async function checkIfElementExists(query, idOrName, nameOfEditedObject, typeOfEdited, nameOfNotFound, typeOfNotFound){
    if(!((await pool.query(query,[idOrName]))[0][0])){
        return `Не було додано/видалено/змінено наступний ${typeOfEdited} ${nameOfEditedObject}. Причина: ${typeOfNotFound} ${nameOfNotFound} не знайдено` ;
    }
    return false;
}

export async function classesInsert(req,res,next) {
    let data = req.body;
    for await (let i of data) {
        await pool.query(classInsertQuery,[i.id,i._name,i.shift_id])
    }
    res.status(successMessage.code).send(successMessage.message)
}



export async function shiftsUpdate(req,res,next) {
    let data = req.body;
    for await (let i of data) {
        await pool.query(shiftDeleteQuery,[i._name,i.id])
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

export async function shiftsInsert(req,res,next) {
    let data = req.body;
    for await (let i of data) {
        await pool.query(shiftInsertQuery,[i.id,i._name])
    }
    res.status(successMessage.code).send(successMessage.message)
}