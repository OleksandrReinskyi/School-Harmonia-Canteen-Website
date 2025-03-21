import { allClasses, getPrivilegedInfo } from "../models/sqlqueries.js";
import { exportForMultipleCLasses, exportForSingleClass } from "../services/export.js";
import pool from "../api/connectDB.js"

export async function getView(req,res){
    if(res.locals.info.access["canExportForAll"]){ // renders view and passes data with this structure {"parallelName:[classes]"}
        let allClasses = (await pool.query("SELECT id,_name FROM class;"))[0]; 
        let data = {};
        for(let item of allClasses){
            let par = item._name.replace(/\-.+/g,"");
            data[par] ? data[par].push(item) : data[par] = [item];
        }
        res.render("Admin/Export.ejs",{data:data})
        return;
    }else if(res.locals.info.access["canExport"]){
        res.render("Teacher/Export.ejs")
        return;
    }

}

/**
 * Handles month export for teacher and admin
 */

export async function exportMonth(req,res,next){
    let startMonth = new Date(req.body.date);
    let nextMonth = new Date(startMonth.getFullYear(),startMonth.getMonth()+ 1) // get nextMonth's first day
    let privilegedInfo = (await pool.query(getPrivilegedInfo))[0];

    if(res.locals.info.access["canExportForAll"]){
        let classObj = await exportForMultipleCLasses(startMonth,nextMonth,req.body.classes,false);

        res.status(200).send(JSON.stringify({
            privilegedInfo:privilegedInfo,
            pupils:classObj
        }))
    }
    else if(res.locals.info.access["canExport"]){ 
        let classTutor = res.locals.info.class_tutor;
        
        let classObj = await exportForMultipleCLasses(startMonth,nextMonth,[classTutor],false);
        
        res.status(200).send(JSON.stringify({
            privilegedInfo:privilegedInfo,
            pupils:classObj
        }))
    }  
}

/**
 * Handles week export for teacher and admin
 */

export async function exportWeek(req,res,next){
    let dates = req.body;
    let privilegedInfo = (await pool.query(getPrivilegedInfo))[0];
    let startDate = new Date(Number(dates.start));
    let endDate = new Date(Number(dates.end));

    if(res.locals.info.access["canExportForAll"]){
        let classObj = await exportForMultipleCLasses(startDate,endDate,req.body.classes,true);

        res.status(200).send(JSON.stringify({
            privilegedInfo:privilegedInfo,
            pupils:classObj
        }))
    }
    else if(res.locals.info.access["canExport"]){ 
        let classTutor = res.locals.info.class_tutor;

        let classObj = await exportForMultipleCLasses(startDate,endDate,[classTutor],true);
        res.status(200).send(JSON.stringify({
            privilegedInfo:privilegedInfo,
            pupils:classObj
        }))
    }  



}