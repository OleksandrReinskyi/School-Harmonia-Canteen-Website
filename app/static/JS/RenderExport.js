import { setUpErrorHandling } from "../../helpers/ErrorMessages.js";

const MonthSelect = document.querySelector("#month-select");

const months = [
    "Січень",   
    "Лютий",    
    "Березень", 
    "Квітень",  
    "Травень",  
    "Червень",  
    "Липень",   
    "Серпень",  
    "Вересень", 
    "Жовтень",  
    "Листопад", 
    "Грудень"   
];



function renderMonths(){
    MonthSelect.innerHTML = "";

    let currMonth = (new Date()).getMonth();
    let currYear = (new Date()).getFullYear();
    for(let i = currMonth, j = currYear, count = currMonth; count > (currMonth-5);count--,i--){
        if(i==-1){
            j--;
            i = 11;
        }
        let currDate = new Date(j,i+1);
        let text = `${months[i]} ${j}`
        let value = currDate.toISOString();
        MonthSelect.insertAdjacentHTML("afterbegin",createMonth(text,value))
    }
}

function createMonth(text,value){
    return `<option value="${value}" class="">${text}</option>`
}

function setUpDocument(event){
    renderMonths();
}
document.addEventListener("DOMContentLoaded",setUpDocument)


setUpErrorHandling(window)