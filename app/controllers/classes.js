import pool from "../api/connectDB.js"
import { formatClassesByParallel } from "../helpers/Helpers.js";
import {allClasses} from "../models/sqlqueries.js"

/**
 * Renders a page containing a link to all classes in fromat "/order?class=1&day..."
 */

export async function getAllClasses(req,res){

    let classes = (await pool.query(allClasses))[0]; 
    let data = formatClassesByParallel(classes);

    let date = {day:req.query.day,month:req.query.month,year:req.query.year};

    res.render("Admin/OrderClasses.ejs",{classes:data,date:date})
    
    }