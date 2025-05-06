import { formatData } from "../../../helpers/Helpers.js";

let prompt = document.querySelector("#prompt");

let dashboardButton = document.querySelector("#prompt__dashboard");
let classesButton = document.querySelector("#prompt__classes");
let menuButton = document.querySelector("#prompt__menu");
let promptText = document.querySelector("#prompt__text");




window.displayPrompt = function(event){
    event.preventDefault()
    let linkInfo = event.target.getAttribute("href"); 

    let linkUrl = new URL(window.location.href + linkInfo.replace("/",""));
    promptText.innerHTML = `Оберіть дію <br> ${formatData(linkUrl.searchParams.get("day"),linkUrl.searchParams.get("month"),linkUrl.searchParams.get("year"))}`

    let menuAdress = "menu";
    let dashboardAdress = "dashboard";
    let classesAdress = "classes";
    
    menuButton?.setAttribute("href",linkInfo.replace("order",menuAdress))
    dashboardButton?.setAttribute("href",linkInfo.replace("order",dashboardAdress))
    classesButton?.setAttribute("href",linkInfo.replace("order",classesAdress))

    prompt.classList.add("active");
}