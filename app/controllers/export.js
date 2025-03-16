import { getPrivilegedInfo } from "../models/sqlqueries.js";
import { exportForMultipleCLasses, exportForSingleClass } from "../services/export.js";
import pool from "../api/connectDB.js"

export function getView(req,res){
    if(res.locals.access["canExportForAll"]){
        res.render("Admin/Export.ejs")
        return;
    }else if(res.locals.access["canExport"]){
        res.render("Teacher/Export.ejs")
        return;
    }

}


export async function exportMonth(req,res,next){
    let startMonth = new Date(req.body.date);

    let nextMonth = new Date(startMonth.getFullYear(),startMonth.getMonth()+ 1)


    let privilegedInfo = (await pool.query(getPrivilegedInfo))[0];

    if(res.locals.access["canExportForAll"]){
        //manager Export
    }
    else if(res.locals.access["canExport"]){ 
        let classTutor = res.locals.info.class_tutor;
        
        let classObj = await exportForMultipleCLasses(startMonth,nextMonth,[classTutor],false);
        res.status(200).send(JSON.stringify({
            privilegedInfo:privilegedInfo,
            pupils:classObj
        }))
    }  
}

export async function exportWeek(req,res,next){
    let dates = req.body;
    let privilegedInfo = (await pool.query(getPrivilegedInfo))[0];
    let startDate = new Date(Number(dates.start));
    let endDate = new Date(Number(dates.end));

    if(res.locals.access["canExportForAll"]){
        //manager Export
    }
    else if(res.locals.access["canExport"]){ 
        let classTutor = res.locals.info.class_tutor;

        let classObj = await exportForMultipleCLasses(startDate,endDate,[classTutor],true);
        res.status(200).send(JSON.stringify({
            privilegedInfo:privilegedInfo,
            pupils:classObj
        }))
    }  



}