import { SQLTables } from "../helpers/data.js";
import { loginError, successMessage, unforseenError } from "../helpers/ErrorMessages.js";
import { checkPasswordByLogin } from "../models/sqlmodels.js";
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
    let user = (await checkPasswordByLogin(userName,userPassword));
    

    if(user){
        let type = user.user_type
        let jwtObject = {
            id:user.id,
            name:user._name,
            login:user._login
        };
        let expiryTime;

        if(type==SQLTables.teacher){
            jwtObject.class_tutor = user.class_tutor;
            expiryTime =  "30m" 
        }else if(type==SQLTables.pupil){
            jwtObject._class = user._class;
            expiryTime =  "30m"
        }else{
            expiryTime = "24h"; // for admins
        }



        jwt.sign(jwtObject,process.env.JWT_SECRET,{
            algorithm: "HS256",
            expiresIn: expiryTime
        },(err,token)=>{
                if(err) throw err;
                res.cookie("token",token,{
                    httpOnly:true,
                    sameSite:"Strict",
                    secure:process.env.NODE_ENV ==="production"
                });

                res.status(200).send(successMessage)
        });
    }else{
        res.status(loginError.code).send(loginError.message);
    } 
}