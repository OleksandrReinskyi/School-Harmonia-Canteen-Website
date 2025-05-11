import { exportQuery, getPrivilegedInfo, singleClassQuery, singlePupilQuery, snapshotsQuery } from "../models/sqlqueries.js";
import pool from "../api/connectDB.js"
import { formatClassesByParallel } from "../helpers/Helpers.js";
import { idOfNotPrivileged } from "../helpers/data.js";

export async function getView(req,res){
    let data = {};
    data.currentPrivileges = (await pool.query("SELECT id,_name,color FROM privilege"))[0]; 
    if(res.locals.info.access["canExportForAll"]){ // renders view and passes data with this structure {"parallelName:[classes]"}
        let allClasses = (await pool.query("SELECT id,_name FROM class;"))[0]; 
        data.classes = formatClassesByParallel(allClasses);
        res.render("Admin/Export.ejs",{data:JSON.stringify(data)})
        return;
    }else if(res.locals.info.access["canExportForClass"]){
        data.class_tutor = res.locals.info.class_tutor;
        res.render("Teacher/Export.ejs",{data:JSON.stringify(data)})
        return;
    }else if(res.locals.info.access["canExportForSelf"]){
        let id = res.locals.info.id;
        data.class = (await pool.query("SELECT * FROM pupil WHERE id = ?",[id]))[0][0].class
        res.render("Pupil/Export.ejs",{data:JSON.stringify(data)})
        return;
    }
    

}

/**
 * Exports data from startdate to enddate. 
 * Displays of price, normal pupils and privileged pupils can be toggled.
 * Sends back an object {
    * currentPrivileges: [],
    * exportInfo: [class:{userId:{info,orders:[...]}}],
    * headers: []
    * privileges: [day-snapshotOfPrivileges]
 * }
 */


export async function exportData(req,res,next) {

    let {start,end,classes,price,normal,privileged} = req.body;

    let startDate = new Date((new Date(start)).toUTCString());
    let endDate = new Date((new Date(end)).toUTCString());

    let currentPrivileges = (await pool.query(getPrivilegedInfo))[0];

    let privileges = [];
    let exportObj = {};
    let headers = [];

    if(res.locals.info.access["canExportForClass"]){ // eliminate the possibility of input change from teacher
        classes = [res.locals.info.class_tutor]
    }

    for await(let cls of classes){
        let buffer = new Date(startDate.toUTCString());
        let classObj={};
        let classInfo = (await pool.query("SELECT * FROM class WHERE id=?",[cls]))[0][0];

        
        let pupils; 

        if(res.locals.info.access["canExportForSelf"]){ //select only one pupil from database 
            pupils = (await pool.query(singlePupilQuery,[res.locals.info.id]))[0]
        }else{
            pupils = (await pool.query(singleClassQuery,[cls]))[0]
        }
    
        // Get pupils and sort out according to the request
        for(let i of pupils){ 
            if(!privileged && i.privileged != idOfNotPrivileged){
                continue;
            }
            if(!normal && i.privileged == idOfNotPrivileged) continue
            classObj[i.id] = {
                orders:[],
                info: {
                    name:i._name,
                    privileged:i.privileged
                }
            }
        }

        let index = 0;
        while(buffer.getTime() <= endDate.getTime()){
            if(price){
                if(!privileges[index]){ //dont want to run cycle twice, so to get snapshots of prices use the same function
                    let snapshots = (await pool.query(snapshotsQuery,[buffer.getUTCDate(),buffer.getUTCMonth(),buffer.getUTCFullYear()]))[0][0];
                    if(snapshots) privileges[index] = JSON.parse(snapshots.prices);
                    else{
                        let obj = {};
                        for(let priv of currentPrivileges){
                            obj[priv.id] = priv.price;
                        }
                        privileges[index] = obj;
                    } 
                }
            }

            if(!headers[index]){ // form headers 
                headers.push(buffer.getUTCDate());
            }

            let orders = (await pool.query(exportQuery,[buffer.getUTCDate(),buffer.getUTCMonth(),buffer.getUTCFullYear(),cls]))[0];
            
            for(let order of orders){
                let orderedValue = order.ordered;
                let orderedInfo = Boolean(order.ordered); // Because text value changes (space for privileged pupils when they order) additional info about existance of the order is added to count them in the end 
                if(classObj[order.id]?.info.privileged != idOfNotPrivileged ){ //put H where pupil didn't order if pupil is privileged
                    if(!order.ordered ){
                        orderedValue = "Н"
                        orderedInfo = 0;
                    }else{
                        orderedValue = ""
                        orderedInfo = 1;
                    }
                }
                classObj[order.id]?.orders.push({ 
                    ordered:orderedValue,
                    privilege:order.user_privilegeId,
                    orderedInfo: orderedInfo
                })
            }
            
            buffer.setUTCDate(buffer.getUTCDate() + 1);
            index++;
        }
        exportObj[classInfo._name] = classObj;
    }

    if(price){
        headers.push("Ціна");
    }
    headers.push("Замовлень");
    headers.unshift("Ім'я");
    headers.unshift("№");

    res.status(200).send({
        exportData:exportObj,
        privileges:privileges,
        currentPrivileges:currentPrivileges,
        headers: headers
    })
}