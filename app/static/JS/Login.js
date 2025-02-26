import {formatErrors, handleErrors } from "../../helpers/ErrorMessages.js";

const form = document.querySelector("form");
const inputName = document.querySelector("#inputName");
const inputPassword = document.querySelector("#inputPassword");

async function login(event){

    event.preventDefault();

    const response = await fetch("/login",{
        method:"POST",
        body:JSON.stringify({
            userName:inputName.value,
            userPassword: inputPassword.value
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

window.addEventListener("error",function(e){
    handleErrors(e.error,document)
})
window.addEventListener("unhandledrejection",function(e){
    handleErrors(e.reason,document)
})

form.addEventListener("submit",login)