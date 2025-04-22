import { updateMenu, ingridientsInMenu, insertIngridients, insertMenu, menuQuery, deleteAllIngridients, snapshotsQuery } from "../models/sqlqueries.js";
import pool from "../api/connectDB.js"
import { menuPriceError, successMessage } from "../helpers/ErrorMessages.js";
import { idOfNotPrivileged } from "../helpers/data.js";
import { getMenuPrice } from "../models/sqlmodels.js";

/**
 * Gets all of the necessary data to load on page where admin can update certain menu on certain day.
 */

export async function getMenuUpdatePage(req,res){
    let date = req.query;


    let menu = (await pool.query(menuQuery,[date.day,date.month,date.year]))[0][0];
    let ingridients = [];

    let notPrivilegePrice = await getMenuPrice(date.day,date.month,date.year) ; 


    if(menu){
        ingridients = (await pool.query(ingridientsInMenu,[menu.id]))[0];
        menu.price = notPrivilegePrice;
    }else{
        menu = {
            id:null,
            price: 0,
            _name:""
        };
    }
    menu.maxPrice = notPrivilegePrice;

    menu.date = date;

    res.render("Admin/ChangeMenu.ejs",{
        data:{
            ingridients:ingridients,
            menu:menu ? menu : {},
            toString(){
                return JSON.stringify(this)
            }
        }
    })
}

/**
 * Deletes old ingridients and then inserts new ones into menu. This simplifies the need to check specifically what admin has changed in every ingridient.  
 */

export async function insertIngridientsIntoMenu(req,res){
    const menuId = req.body.menuId;
    let ingridients = req.body.data;

    await pool.query(deleteAllIngridients,[menuId])

    for await(let i of ingridients){
        await pool.query(insertIngridients,[menuId,i._name,i.price,i.weight])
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

    let notPrivilegePrice = await getMenuPrice(date.day,date.month,date.year);

    if(price!=notPrivilegePrice){
        res.status(menuPriceError.code).send(menuPriceError.message);
        return;
    }

    if(menuId==null){ // create a menu and send its id as response
        let result = (await pool.query(insertMenu,[_name,date.day,date.month,date.year]));

        message.menuId = result[0].insertId;
    }else{
        await pool.query(updateMenu,[_name,price,menuId])
        message.message = successMessage.message;
    }

    res.status(successMessage.code).send(JSON.stringify(message))
}