import { setUpErrorHandling,formatErrors } from "../../../helpers/ErrorMessages.js";
const {pupils} = window.serverData;

const table = document.querySelector("#orders_table");

function renderTable(pupils){
    pupils.sort((a,b)=>{
        return a._name.localeCompare(b._name);
    })
    
    let tbody = table.querySelector("tbody");

    for(let i in pupils){
        tbody.insertAdjacentHTML("beforeend",createTableRow(pupils[i],i))
    }
}

function createTableRow(pupil,index){
    return `
        <tr data-id="${pupil.user_id}">
            <td>${Number(index)+1}</td>
            <td><label for="${pupil.user_id}">${pupil._name}</label></td>
            <td><input data-name="OrderForOne" type="checkbox" id="${pupil.user_id}" class="orders_checkbox" value="true" ${pupil.ordered ? "checked" : ""}></td>
        </tr>
    `
}


document.addEventListener("DOMContentLoaded",(addEventListener)=>{
    renderTable(pupils);
})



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