import { getPrivilegedInfo } from "../models/sqlqueries.js";
import { exportForSingleClass } from "../services/export.js";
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
    let date = new Date(req.body.date);
    let year = date.getFullYear();
    let month = date.getMonth()-1;

    let maxDate = new Date(year,month+1)
    maxDate.setDate(maxDate.getDate()-1)
    let maxDay = maxDate.getDate();

    let privilegedInfo = (await pool.query(getPrivilegedInfo))[0];

    if(res.locals.access["canExportForAll"]){
        
    }
    else if(res.locals.access["canExport"]){ 
        let classTutor = res.locals.info.class_tutor;
        let classObj = await exportForSingleClass(month,year,maxDay,classTutor);
        res.status(200).send(JSON.stringify({
            privilegedInfo:privilegedInfo,
            pupils:classObj,
            date: {month:month,year:year}
        }))
    }
}