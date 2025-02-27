import { allIngridientsQuery, updateMenu, deleteIngridients, ingridientsInMenu, insertIngridients, insertMenu, menuQuery, updateIngridientPrice, updateIngridientWeight } from "../models/sqlqueries.js";
import pool from "../api/connectDB.js"
import { successMessage } from "../helpers/ErrorMessages.js";

/**
 * Gets all of the necessary data to load on page where admin can update certain menu on certain day.
 */

export async function getMenuUpdatePage(req,res){
    let date = req.query;

    let ingridients = (await pool.query(ingridientsInMenu,[date.day,date.month,date.year]))[0];
    let menu = (await pool.query(menuQuery,[date.day,date.month,date.year]))[0][0] ;
    
    let allIngridients = (await pool.query(allIngridientsQuery,[date.day,date.month,date.year]))[0]; 
    if(!menu){ // if menu wasn't created yet, we send an empty object to just be able to crate a class without an error
        menu = {
            id:null,
            price: 0,
            _name:""
        }
    }
    menu.date = date;
    res.render("Admin/ChangeMenu.ejs",{
        data:{
            ingridients:ingridients,
            allIngridients: allIngridients,
            menu:menu ? menu : {},
            toString(){
                return JSON.stringify(this)
            }
        }
    })
}

/**
 * Handles insertion (firstly it inserts with price=0 and weight=0, because then the request regarding update of ingridients is made from client side) of ingridients into a certain menu
 */

export async function insertIngridientsIntoMenu(req,res){
    const menuId = req.body.menuId;
    let ingridients = req.body.data;

    for await(let i of ingridients){
        await pool.query(insertIngridients,[menuId,i,0,0])
    }
    res.status(successMessage.code).send(successMessage.message)

}


/**
 * Handles deletion of ingridients
 */
export async function deleteIngridientsFromMenu(req,res) {
    const menuId = req.body.menuId;
    let ingridients = req.body.data;
    for await(let i of ingridients){
        await pool.query(deleteIngridients,[menuId,i])
    }
    res.status(successMessage.code).send(successMessage.message)
}


/**
 * Updates ingridients info in menu_ingridients table. The code structure is ass because the client side logic does not allow to set new price and weight simultaneously.
 */

export async function updateMenuIngridients(req,res){
    const menuId = req.body.menuId;
    let ingridients = req.body.data;
    for await(let i of Object.keys(ingridients)){
        let item = ingridients[i];
        if(!(typeof item.price == "undefined")){
            await pool.query(updateIngridientPrice,[item.price,menuId,i])
        }
        if(!(typeof item.weight == "undefined")){
            await pool.query(updateIngridientWeight,[item.weight,menuId,i])
        }
    }

    res.status(successMessage.code).send(successMessage.message)

}

/**
 * Creates a menu if there's no initial id (no menu was rendered in the first place) and updates it if there was a menu
 */

export async function updateMenuInfo(req,res){
    const {_name,price} = req.body;
    const date = req.body.date;
    const menuId = req.body.id;
    let message = {};

    if(menuId==null){ // create a menu and send its id as response
        let result = (await pool.query(insertMenu,[_name,date.day,date.month,date.year,price]));
        message.menuId = result[0].insertId;
    }else{
        await pool.query(updateMenu,[_name,price,menuId])
        message.message = successMessage.message;
    }

    res.status(successMessage.code).send(JSON.stringify(message))
}