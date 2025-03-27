import { scriptError } from "../../helpers/ErrorMessages.js";
import {formatData} from "../../helpers/Helpers.js"

const {menu} = window.serverData 

const menuElement = document.querySelector("#menu_wrapper");

function renderMenu(menu){
    if(!menu.info.id){
        menuElement.insertAdjacentHTML("beforeend",renderWarning(menu.info))
    }
    else{
        menuElement.insertAdjacentHTML("beforeend",renderMenuInfo(menu.info));
        menuElement.insertAdjacentElement("beforeend",renderMenuBody(menu.ingridients));
    }

}

function renderWarning(info){
    return `
    <div id="menu_warning">
        <h1 id="menu_warning">Вибачте, на цей день меню ще не призначене! </h1>
        <h3 id="menu_date">Дата: ${formatData(info.day,info.month,info.year)}</h3>
    </div>
    
    `
}



function renderMenuInfo(info){
    return `
    <div id="menu_info">
        <h1 id="menu_name">Назва: ${info.name}</h1>
        <h3 id="menu_price">Ціна: ${info.price}</h3>
        <h3 id="menu_date">Дата: ${formatData(info.day,info.month,info.year)}</h3>
    </div>
    
    `

}
function renderMenuBody(ingridients){
    let menuBody = document.createElement("div");
    menuBody.classList.add("menu__body");

    for(let item of ingridients){
        menuBody.insertAdjacentHTML("beforeend",createMenuItem(item))
    }
    return menuBody;

}
function createMenuItem(item){
    return `
        <div class="menu_item">
            <div class="item_info">
                <p class="item_name">${item.ingridient_name}</p>
                <p class="item_price">Ціна: ${item.ingridient_price}</p>
                <p class="item_weight">Вага: ${item.ingridient_weight}</p>
            </div>
        </div>
    `
}

if(window.serverData == undefined){
    alert(scriptError("ServerData is undefined"))
}else{
    const {menu} = window.serverData;
    document.addEventListener("DOMContentLoaded",(addEventListener)=>{
        renderMenu(menu)
     }) 
}
 