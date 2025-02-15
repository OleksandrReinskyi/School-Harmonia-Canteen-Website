import { allIngridientsQuery, createIngridientQuery, deleteingridientQuery, updateIngridientQuery} from "../../models/sqlqueries.js"
import pool from "../../api/connectDB.js"
import fs from "fs"
import path from "path"
import { successMessage } from "../../helpers/ErrorMessages.js"

/** 
 * Gets ingridients control view page for admin with all of the ingridients in database
*/

export async function getView(req,res){
    let ingridients = (await pool.query(allIngridientsQuery))[0]

    res.render("Admin/IngridientsControl.ejs",{data:ingridients})
}


/**
 * Creates an ingridient in database and sends its info back to the client 
 */

export async function createIngridient(req,res){
    let imagePath = "imgs/" + req.file.filename;
    let {name,desc} = req.body;
    let createdIngr = (await pool.query(createIngridientQuery,[name,imagePath,desc]))[0].insertId;
    res.status(200).send(JSON.stringify({id:createdIngr, photo:imagePath,name:name,desc:desc}))
}

/**
 * Deletes an ingridient and deletes a photo of it
 */

export async function deleteIngridient(req,res){
    let {img,id} = req.body;
    
    await pool.query(deleteingridientQuery,[id]);
    fs.unlink(path.join("app/static",img),(err)=>{
        if(err) throw err;
    });
    res.status(200).send(successMessage)
}

/**
 * Updates an ingridient deleting a previous photo if needed
 */

export async function updateIngridient(req,res){
    let {name,desc,prevImg,id} = req.body;
    
    let imagePath = "imgs/" + req.file.filename;

    await pool.query(updateIngridientQuery,[name,desc,imagePath,id])

    fs.unlink(path.join("app/static",prevImg),(err)=>{
        if(err) throw err;
    });

    res.status(200).send(JSON.stringify({photo:imagePath,name:name,desc:desc}))

}