import { allIngridientsQuery, updateMenu, deleteIngridients, ingridientsInMenu, insertIngridients, insertMenu, menuQuery } from "../models/sqlqueries.js";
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
    if(!menu){
        menu = {
            id:null,
            price: 0,
            _name:""
        }
    }
    menu.date = date;
    res.render("Admin/ChangeMenu.ejs",{data:{
        ingridients:ingridients,
        allIngridients,
        menu:menu ? menu : {},
        toString: function(){
            return JSON.stringify(this);
        }
    }
    })
}

/**
 * Handles deletion and insetion of ingridients into a certain menu
 */

export async function changeMenuIngridients(req,res){

    console.log(req.body)
    // const menuId = req.body.info.menuId;
    // let ingridients;
    // let query;
    // if(req.method=="PUT"){
    //     ingridients = req.body.data;
    //     query = insertIngridients
    // }else if(req.method=="DELETE"){
    //     ingridients = req.body.data;
    //     query = deleteIngridients
    // }

    // for await(let i of ingridients){
    //     await pool.query(query,[menuId,i])
    // }
    // res.status(200).send(successMessage)
}


export async function updateMenuIngridients(req,res){

}

/**
 * Creates a menu if there's no initial id (no menu was rendered in the first place) and updates it if there was a menu
 */

export async function updateMenuInfo(req,res){
    const {_name,price} = req.body;
    const date = req.body.date;
    const menuId = req.body.id;
    let message;

    if(menuId==null){ // create a menu and send its id as response
        let result = (await pool.query(insertMenu,[_name,date.day,date.month,date.year,price]));
        message = result[0].insertId
    }else{
        await pool.query(updateMenu,[_name,price,menuId])
        message = successMessage;
    }

    res.status(200).send(JSON.stringify(message))
}