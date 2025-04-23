import { allClasses, exportQuery, getPrivilegedInfo, singleClassQuery, snapshotsQuery } from "../models/sqlqueries.js";
import { exportForMultipleCLasses, exportForSingleClass } from "../services/export.js";
import pool from "../api/connectDB.js"
import { formatClassesByParallel, formatData } from "../helpers/Helpers.js";
import { idOfNotPrivileged } from "../helpers/data.js";

export async function getView(req,res){
    if(res.locals.info.access["canExportForAll"]){ // renders view and passes data with this structure {"parallelName:[classes]"}
        let allClasses = (await pool.query("SELECT id,_name FROM class;"))[0]; 
        let data = formatClassesByParallel(allClasses);
        res.render("Admin/Export.ejs",{data:JSON.stringify(data)})
        return;
    }else if(res.locals.info.access["canExport"]){
        res.render("Teacher/Export.ejs")
        return;
    }

}

// /**
//  * Handles month export for teacher and admin
//  */

// export async function exportMonth(req,res,next){
//     let startMonth = new Date(req.body.date);
//     let nextMonth = new Date(startMonth.getFullYear(),startMonth.getMonth()+ 1) // get nextMonth's first day
//     let privilegedInfo = (await pool.query(getPrivilegedInfo))[0];

//     if(res.locals.info.access["canExportForAll"]){
//         let classObj = await exportForMultipleCLasses(startMonth,nextMonth,req.body.classes,false);

//         res.status(200).send(JSON.stringify({
//             privilegedInfo:privilegedInfo,
//             pupils:classObj
//         }))
//     }
//     else if(res.locals.info.access["canExport"]){ 
//         let classTutor = res.locals.info.class_tutor;
        
//         let classObj = await exportForMultipleCLasses(startMonth,nextMonth,[classTutor],false);
        
//         res.status(200).send(JSON.stringify({
//             privilegedInfo:privilegedInfo,
//             pupils:classObj
//         }))
//     }  
// }

// /**
//  * Handles week export for teacher and admin
//  */

// export async function exportWeek(req,res,next){
//     let dates = req.body;
//     let privilegedInfo = (await pool.query(getPrivilegedInfo))[0];
//     let startDate = new Date(Number(dates.start));
//     let endDate = new Date(Number(dates.end));

//     if(res.locals.info.access["canExportForAll"]){
//         let classObj = await exportForMultipleCLasses(startDate,endDate,req.body.classes,true);

//         res.status(200).send(JSON.stringify({
//             privilegedInfo:privilegedInfo,
//             pupils:classObj
//         }))
//     }
//     else if(res.locals.info.access["canExport"]){ 
//         let classTutor = res.locals.info.class_tutor;

//         let classObj = await exportForMultipleCLasses(startDate,endDate,[classTutor],true);
//         res.status(200).send(JSON.stringify({
//             privilegedInfo:privilegedInfo,
//             pupils:classObj
//         }))
//     }  



// }



export async function exportData(req,res,next) {
    let {start,end,classes,price,normal,privileged} = req.body;
    let startDate = new Date((new Date(start)).toUTCString());
    let endDate = new Date((new Date(end)).toUTCString());

    let currentPrivileges = (await pool.query(getPrivilegedInfo))[0];

    let privileges = [];
    let exportObj = {};
    let headers = [];
    

    for await(let cls of classes){
        let buffer = new Date(startDate.toUTCString());
        let index = 0;
        let classObj={};
        let classInfo = (await pool.query("SELECT * FROM class WHERE id=?",[cls]))[0][0];

        if(normal){
            let pupils = (await pool.query(singleClassQuery,[cls]))[0]
        
            for(let i of pupils){ 
                if(!privileged && i.privileged != idOfNotPrivileged){
                    continue;
                }
                classObj[i.id] = {
                    orders:[],
                    info: {
                        name:i._name,
                        privileged:i.privileged
                    }
                }
            }
        }

 
        while(buffer.getTime() <= endDate.getTime()){
            if(price){
                if(!privileges[index]){
                    let snapshots = (await pool.query(snapshotsQuery,[buffer.getUTCDate(),buffer.getUTCMonth(),buffer.getUTCFullYear()]))[0][0];
                    if(snapshots) privileges[index] = snapshots.prices;
                    else{
                        let obj = {};
                        for(let priv of currentPrivileges){
                            obj[priv.id] = priv.price;
                        }
                        privileges[index] = obj;
                    } 
                }
            }

            if(!headers[index]){
                headers.push(formatData(buffer.getUTCDate(),buffer.getUTCMonth(),null));
            }

            let orders = (await pool.query(exportQuery,[buffer.getUTCDate(),buffer.getUTCMonth(),buffer.getUTCFullYear(),cls]))[0];
            if(orders){
                for(let order of orders){
                    classObj[order.id]?.orders.push({ 
                        ordered:order.ordered,
                        privilege:order.user_privilegeId
                    })
                }
            }


            buffer.setUTCDate(buffer.getUTCDate() + 1);
            index++;
        }
        exportObj[classInfo._name] = classObj;
    }

    headers.push("Замовлень");
    if(price){
        headers.push("Ціна");
    }
    headers.unshift("Ім'я");

    res.status(200).send({
        exportData:exportObj,
        privileges:privileges,
        currentPrivileges:currentPrivileges,
        headers: headers
    })
}