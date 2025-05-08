import { setUpErrorHandling } from "../../../helpers/ErrorMessages.js";
import {formatErrors } from "../../helpers/ErrorMessages.js";

const form = document.querySelector("form");
const inputName = document.querySelector("#inputName");
const inputPassword = document.querySelector("#inputPassword");

async function login(event){

    event.preventDefault();

    const response = await fetch("/login",{
        method:"POST",
        body:JSON.stringify({
            userName:inputName.value.trim(),
            userPassword: inputPassword.value.trim()
        }),
        headers:{"Content-Type":"application/json"},
        credentials:"include"
    });
    if(!response.ok){
        throw await formatErrors(response)
    }else{
        window.location.replace("login","home");
    }
    
   
}

setUpErrorHandling(window)

form.addEventListener("submit",(event)=>{
    inputPassword.setAttribute("type","password")
    login(event)
})

