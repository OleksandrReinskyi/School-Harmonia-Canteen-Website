import pool from "../api/connectDB.js"

/**
 * Checks for JWT token and renders an appropriate home page.
 * @returns {undefined}
 */
export async function getView(req,res,next){

    res.status(200).render("Home.ejs")
}
