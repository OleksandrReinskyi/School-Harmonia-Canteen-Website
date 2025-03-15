import pool from "../api/connectDB.js"
import { idOfNotPrivileged } from "../helpers/data.js";
import { classOrdersForDay, getPrivilegedInfo, singleClassQuery } from "../models/sqlqueries.js";

export async function exportForSingleClass(dateStart,dateEnd,classId,includeNormal){
    let classObj={};

    let pupils = (await pool.query(singleClassQuery,[classId]))[0]

    for(let i of pupils){ // Format data
        if(i.privileged == idOfNotPrivileged && !includeNormal){ // sort out the not-privileged
            continue;
        }
        classObj[i._name] = {
            orders:[],
            info: {
                id:i.id,
                privileged:i.privileged
            }
        }
    }
  

    while(dateStart.getTime() <= dateEnd.getTime()){ // make order requests
        let day = dateStart.getDate();
        let month = dateStart.getMonth()+1;
        let year = dateStart.getFullYear();
        
        let orders = (await pool.query(classOrdersForDay,[day,month,year,classId]))[0];
        console.log(orders)
        for(let order of orders){  
            if(!classObj[order._name]){ // sort out the not-privileged
                continue;
            }
            classObj[order._name].orders.push(order.ordered)
        }

        dateStart.setDate(dateStart.getDate()+1); //using data autocorrection to loop beetween chosen dates (months and years are changed automatically) 

        
    }
    return classObj;
}

