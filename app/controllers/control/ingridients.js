import { allIngridientsQuery, createIngridientQuery, deleteingridientQuery, updateIngridientQuery} from "../../models/sqlqueries.js"
import pool from "../../api/connectDB.js"
import { successMessage } from "../../helpers/ErrorMessages.js"
import { deleteImage, getImagePath } from "../../services/control/ingridients.js"



/** 
 * Gets ingridients control view page for admin with all of the ingridients in database
*/

export async function getView(req,res){
    let ingridients = (await pool.query(allIngridientsQuery))[0]

    res.render("Admin/IngridientsControl.ejs",{data:JSON.stringify({ingridients})})
}
    

/**
 * Creates an ingridient in database and sends its info back to the client 
 */

export async function createIngridient(req,res){
    let imagePath = getImagePath(req)
    let {name} = req.body;
    let createdIngr = (await pool.query(createIngridientQuery,[name,imagePath]))[0].insertId;
    
    res.status(200).send(JSON.stringify({id:createdIngr, photo:imagePath,_name:name}))
}

/**
 * Deletes an ingridient and deletes a photo of it
 */

export async function deleteIngridient(req,res){
    let {img,id} = req.body;
    await pool.query(deleteingridientQuery,[id]);


    deleteImage(img);
    res.status(successMessage.code).send(successMessage.message)
}

/**
 * Updates an ingridient deleting a previous photo if needed
 */ 

export async function updateIngridient(req,res){
    let {name,prevImg,id} = req.body;
    
    let imagePath = getImagePath(req)

    await pool.query(updateIngridientQuery,[name,imagePath,id])

    deleteImage(prevImg)

    res.status(200).send(JSON.stringify({photo:imagePath,name:name}))

} 