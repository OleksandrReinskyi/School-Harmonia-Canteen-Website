import pool from "../api/connectDB.js"
import { idOfNotPrivileged } from "../helpers/data.js";
import { classOrdersForDayMonthExport, classOrdersForDayWeekExport, getPrivilegedInfo, singleClassQuery } from "../models/sqlqueries.js";

export async function exportForSingleClass(dateStart,dateEnd,classId,includeNormal){
    let classObj={};

    let pupils = (await pool.query(singleClassQuery,[classId]))[0]

    for(let i of pupils){ // Format data
        if(i.privileged == idOfNotPrivileged && !includeNormal){ // sort out the not-privileged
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

    dateStart.setUTCHours(0,0,0)
    dateEnd.setUTCHours(0,0,0)

    while(dateStart.getTime() <= dateEnd.getTime()){ // make order requests
        let day = dateStart.getUTCDate();
        let month = dateStart.getUTCMonth(); // UTC, because otherwise the date is innapropriate
        let year = dateStart.getFullYear();
        let orders;

        if(!includeNormal){
            orders = (await pool.query(classOrdersForDayMonthExport,[day,month,year,classId]))[0];
        }else{
            orders = (await pool.query(classOrdersForDayWeekExport,[day,month,year,classId]))[0];
        }
         

        for(let order of orders){  
            if(!classObj[order.id]){ // sort out the not-privileged
                continue;
            }
            classObj[order.id].orders.push(order.ordered)
        }

        dateStart.setUTCDate(day+1); //using data autocorrection to loop beetween chosen dates (months and years are changed automatically) 

        
    }
    return classObj;
}


export async function exportForMultipleCLasses(dateStart,dateEnd,classesId,includeNormal){
    let classes = {};
    for await (let cls of classesId){
        let className = (await pool.query("SELECT _name FROM class WHERE id = ?",[cls]))[0][0]._name;
        classes[className] = (await exportForSingleClass(dateStart,dateEnd,cls,includeNormal))
    }
    return classes;
}