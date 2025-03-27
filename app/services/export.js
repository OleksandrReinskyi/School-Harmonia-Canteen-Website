import pool from "../api/connectDB.js"
import { idOfNotPrivileged } from "../helpers/data.js";
import { classOrdersForDayMonthExport, classOrdersForDayWeekExport, getPrivilegedInfo, singleClassQuery } from "../models/sqlqueries.js";

/**
 * Makes a request to the database and creates an object with this structure {"pupil":{orders:[],info:[]}}
 */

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
                privileged:i.privileged,
                isNormal: i.privileged == idOfNotPrivileged ? true : false
            }
        }
    }

    let tempDateStart = new Date(dateStart.getTime())
    let tempDateEnd = new Date(dateEnd.getTime())

    tempDateStart.setUTCHours(0,0,0)
    tempDateEnd.setUTCHours(0,0,0)

    while(tempDateStart.getTime() <= tempDateEnd.getTime()){ // make order requests
        let day = tempDateStart.getUTCDate();
        let month = tempDateStart.getUTCMonth(); // UTC, because otherwise the date changes because of a time zone
        let year = tempDateStart.getFullYear();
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

        tempDateStart.setUTCDate(day+1); //using data autocorrection to loop beetween chosen dates (months and years are changed automatically) 

        
    }
    return classObj;
}


/**
 * Creates an object with this structure {"className":objectFromSingleClassFunc}
 * @param {Date} dateStart 
 * @param {Date} dateEnd 
 * @param {Array} classesId - an array with chosen classes ids
 * @param {Boolean} includeNormal - whether to include not privileged pupils
 */

export async function exportForMultipleCLasses(dateStart,dateEnd,classesId,includeNormal){
    let classes = {};
    for await (let cls of classesId){
        let className = (await pool.query("SELECT _name FROM class WHERE id = ?",[cls]))[0][0]._name;
        classes[className] = (await exportForSingleClass(dateStart,dateEnd,cls,includeNormal))
    }
    return classes;
}