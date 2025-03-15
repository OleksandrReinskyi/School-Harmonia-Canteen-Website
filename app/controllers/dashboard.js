import { dataSort } from "../services/dashboard.js";
import pool from "../api/connectDB.js"
import { dashboardQuery, shiftsQuery } from "../models/sqlqueries.js";


export async function getView(req,res){
    let {day,month,year} = req.query;
    let data = (await pool.query(dashboardQuery,[day,month,year]))[0];
    let shifts = (await pool.query(shiftsQuery))[0]
    res.render("Admin/Dashboard.ejs",{data:JSON.stringify(dataSort(data,shifts))})
}