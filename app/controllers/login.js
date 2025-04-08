import { SQLTables } from "../helpers/data.js";
import { loginError, successMessage, unforseenError } from "../helpers/ErrorMessages.js";
import { findUser } from "../models/sqlmodels.js";
import jwt from "jsonwebtoken"
import { verifyJWT } from "../services/jwtservice.js";
import pool from "../api/connectDB.js"
/**
 * Cheks for JWT token. If it is present => redirects to /home route
 * If not (verifyJWT thorws an error) - renders Login page.
 * 
 * P.s: in this way redirectJWT("/login") can't be used, because it create an infinite loop
 */

export async function getView(req,res,next) {
    try{
        await verifyJWT(req.cookies.token);
        res.redirect("/home"); 
    }catch{
        res.render("Login.ejs")
    }
}


/**
 * Checks if there's a user with that crendentials 
 * If yes: creates a JWT token. 
 * (The user is automatically redirected to home by logic in funcion getView)
 * If not: sends 404 error to user
 * 
 */

export async function login(req,res) {
    let {userName,userPassword} = req.body;
    let user = (await findUser(userName,userPassword));
    
    let userTypeQuery = "SELECT * FROM user_type WHERE id = ?";
    if(user){
        let type = user.user_type
        let jwtObject = {
            id:user.id,
            name:user._name,
            login:user._login,
            user_type: type,
            access: (await pool.query(userTypeQuery,[user.user_type]))[0][0]
        };

        if(type==SQLTables.teacher){
            jwtObject.class_tutor = user.class_tutor;
        }else if(type==SQLTables.pupil){
            jwtObject._class = user._class;
        }

        jwt.sign(jwtObject,process.env.JWT_SECRET,{expiresIn:"30m"},(err,token)=>{
                if(err) throw err;
                res.cookie("token",token,{
                    httpOnly:true,
                    sameSite:"Strict",
                    secure:false
                });

                res.status(200).send(successMessage)
        });
    }else{
        res.status(loginError.code).send(loginError.message);
    } 
}