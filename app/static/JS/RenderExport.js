import { setUpErrorHandling } from "../../helpers/ErrorMessages.js";

const MonthSelect = document.querySelector("#month-select");
const WeekSelect = document.querySelector("#month-select");

/**
 * Pseudocode
 * 1) Get current date, 
 * 2) render 5 months before and current (in normal format Months name year )
 * 3) When user selects month, render 4 weeks with dates in format date: "firstDay-lastDay" weekends excluded
 */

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
        console.log("asdasd")
        if(i==-1){
            j--;
            i = 11;
        }
        let currDate = new Date(j,i);
        let text = `${months[i]} ${j}`
        let value = currDate.toISOString();
        MonthSelect.insertAdjacentHTML("afterbegin",createMonth(text,value))
    }
}

function createMonth(text,value){

    return `<option value="${value}" class="">${text}</option>`
}

function renderWeeks(){}

function setUpDocument(event){
    renderMonths();
}
document.addEventListener("DOMContentLoaded",setUpDocument)


setUpErrorHandling(window)