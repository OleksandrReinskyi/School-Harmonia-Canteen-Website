import { dataSort } from "../services/dashboard.js";
import pool from "../api/connectDB.js"
import { dashboardQuery } from "../models/sqlqueries.js";


export async function getView(req,res){
    let {day,month,year} = req.query;
    let data = (await pool.query(dashboardQuery,[day,month,year]))[0];
    console.log(data)
    // res.render("Admin/Dashboard.ejs",{data:JSON.stringify(data)})
}