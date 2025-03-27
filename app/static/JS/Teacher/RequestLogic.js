import {formatErrors, idValidityError, setUpErrorHandling} from "../../../helpers/ErrorMessages.js"
const {menu,pupils} = window.serverData;
console.log(pupils)
const form = document.querySelector("#orders");

let deleteOrders = [];
let insertOrders = [];


/**
 * Sends a request with appropriate data
 */

async function sendRequest(obj,type) {
    obj.day = menu.info.day;
    obj.month = menu.info.month;
    obj.year = menu.info.year;

    let response = await fetch("/order",{
        method:type,
        body:JSON.stringify(obj),
        headers:{
            "Content-Type":"application/json;charset=utf-8"
        }
    })
    if(!response.ok){
        throw await formatErrors(response);
    }
    alert(await response.text())
}

async function makeOrder(event) {
    

}


function setUpDocument(){
    form.addEventListener("submit",makeOrder);
    
}

setUpErrorHandling(window)

document.addEventListener("DOMContentLoaded",setUpDocument)