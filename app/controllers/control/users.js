import pool from "./../../api/connectDB.js"
import { checkTeacherByName, generateHashedPassword } from "../../models/sqlmodels.js"
import { addTeachers, deleteTeachers, updateTeachers } from "../../models/sqlqueries.js"
import { successMessage } from "../../helpers/ErrorMessages.js"
import { createLogin, createPassword } from "../../services/control/users.js"

export function getView(req,res,next){
    res.render("Admin/usersControl.ejs")
}

export function studentsAdd(req,res,next){
    console.log(req.body)
}

export async function teachersAdd(req,res,next){
    let data = req.body;
    let report = {};
    for await(let i of data){
        if(await checkTeacherByName(i.name)){
            continue;
        }

        let login = createLogin(i.name,null);
        let notHashed = createPassword();
        let password = await generateHashedPassword(notHashed);

        let classId = (await pool.query("SELECT id FROM class WHERE _name=?",[i.class]))[0][0].id;
        
        await pool.query(addTeachers,[i.name,login,password,classId]);

        report[i.name] = {"пароль":notHashed, "логін":login};
    }
    res.status(successMessage.code).send(JSON.stringify(report));
    
}

export async function teachersDelete(req,res,next) {
    let data = req.body;
    for await(let i of data){
        if(!(await checkTeacherByName(i.name))){
            continue;
        }
        pool.query(deleteTeachers,[i.name]);
    }
    res.status(successMessage.code).send(successMessage.message)
}

export async function teachersUpdate(req,res,next) {
    let data = req.body;
    for await(let i of data){
        if(!(await checkTeacherByName(i.name))){
            continue;
        }
        let classId = (await pool.query("SELECT id FROM class WHERE _name=?",[i.class]))[0][0].id;
        
        await pool.query(updateTeachers,[classId,i.name]);
    }
    res.status(successMessage.code).send(successMessage.message)
}


