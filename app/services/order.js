import pool from "../api/connectDB.js"
import { idOfNotPrivileged } from "../helpers/data.js";
import { getMenuPrice, getPrivilegeSnapshot } from "../models/sqlmodels.js";
import { pupilOrder,menuOrder,ingridientsOrder,classOrders, insertOrder, deleteOrder } from "../models/sqlqueries.js";
/**
 * Modifies cliend data object, so it contais menu and boolean if pupil ordered for today
 */

export async function getViewPupil(req,res,clientData,day,month,year,userId){

        let pupilsOrder = (await pool.query(pupilOrder,[day,month,year,userId]))[0][0];

        clientData.menu = await getMenu(day,month,year);

        let price = await getMenuPrice(day,month,year);
        let pupilPrivilege = (await pool.query("SELECT privileged FROM pupil WHERE id = ?",[res.locals.info.id]))[0][0].privileged;

        if(pupilPrivilege!=idOfNotPrivileged){
            let privilegesForOrderDay = await getPrivilegeSnapshot(day,month,year);
            price = "Пільга: "+privilegesForOrderDay[pupilPrivilege];
        }

        clientData.menu.info.price = price

        if(pupilsOrder){
            clientData.ordered = true;
        }else{
            clientData.ordered = false;
        }

        res.render("Pupil/Order.ejs", {userId:userId,data:clientData})
}


/**
 * Gets menu and its ingridients for the day requested
 */

async function getMenu(day,month,year){
    let menu = {};

    let thisDayIngridients;
    let thisDayMenu = (await pool.query(menuOrder,[day,month,year]))[0][0]; 
    
    if(!thisDayMenu){
        menu = {
            info:{day:day,
                month:month,
                year:year,
            }} 
    }else{
        thisDayIngridients = (await pool.query(ingridientsOrder,[thisDayMenu.id]))[0]
        menu = {
            info:{day:day,
                month:month,
                year:year,
                id:thisDayMenu.id,
                name:thisDayMenu._name,
            },
            ingridients: thisDayIngridients
        }
    } 

    return menu;
} 

/**
 * Gets orders for certain class (for users's class in case of teacher and for whatever class requested for admin )
 */ 

export async function getViewTeacherAdmin(req,res,day,month,year,className,clientData) {
    clientData.menu = await getMenu(day,month,year);

    let currentPrivilegesInfo = (await pool.query("SELECT * FROM privilege;"))[0];

    clientData.menu.info.price = await getMenuPrice(day,month,year);

    let pupils = (await pool.query(classOrders,[day,month,year,className]))[0]

    clientData.pupils = pupils
    clientData.privilegesInfo = currentPrivilegesInfo;

    res.render("Teacher/Order.ejs",{data:clientData});
}



/**
 * Executes either a delete or post query for order for multiple students
 * @param {Object} body  //object from user
 * @param {String} query // the query
 */

export async function handleTeacherAdminInsert(body,checkFunction) { 
    for await(let item of body.pupils){
        handleStudentInsert(item,body,checkFunction);
    } 
}
 
export async function handleTeacherAdminDelete(body,checkFunction) { 
    for await(let item of body.pupils){
        handleStudentDelete(item,body,checkFunction)
    } 
}


/**
 * Executes either a delete or post query for order for one user
 * @param {Number} id // student's id
 * @param {Object} body // object from user
 * @param {String} query // the query
 */
export async function handleStudentInsert(id,body,checkFunction) {
    if(!(await checkFunction(body.day,body.month,body.year,id))){ // if student orders simultaneously with teacher, redundant orders (max - 1) should be ignored 
        let privilegeId = (await pool.query("SELECT privileged FROM pupil WHERE id = ?",[id]))[0][0].privileged;
        await pool.query(insertOrder,[id,body.day,body.month,body.year,privilegeId]);
    }

}

export async function handleStudentDelete(id,body,checkFunction) {
    if(!(await checkFunction(body.day,body.month,body.year,id))){ // if student orders simultaneously with teacher, redundant orders (max - 1) should be ignored 
        await pool.query(deleteOrder,[id,body.day,body.month,body.year]);
    }

}