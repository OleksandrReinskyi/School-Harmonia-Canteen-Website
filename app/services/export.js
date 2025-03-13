import pool from "../api/connectDB.js"
import { idOfNotPrivileged } from "../helpers/data.js";
import { classOrdersForDay, getPrivilegedInfo, singleClassQuery } from "../models/sqlqueries.js";

export async function exportForSingleClass(month,year,maxDay,classId){
    let classObj={};

    let pupils = (await pool.query(singleClassQuery,[classId]))[0]

    for(let i of pupils){ // Format data
        if(i.privileged == idOfNotPrivileged){ // sort out the not-privileged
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

    for (let day = 1;day<=maxDay;day++){ // make order requests
        let orders = (await pool.query(classOrdersForDay,[day,month,year,classId]))[0];
        for(let order of orders){
            if(!classObj[order._name]){ // sort out the not-privileged
                continue;
            }
            classObj[order._name].orders.push(order.ordered)
        }
        
    }
    return classObj;
}

