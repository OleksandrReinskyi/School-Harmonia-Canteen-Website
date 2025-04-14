import { scriptError } from "../../helpers/ErrorMessages.js";
import {formatData} from "../../helpers/Helpers.js"



const menuElement = document.querySelector("#menu__wrapper");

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
    <div id="menu__info">
        <h1 id="menu__name">Меню ще не призначене! </h1>
        <h2 id="menu__date" class="warning">${formatData(info.day,info.month,info.year)}</h2>
    </div>
    
    `
}

function renderMenuInfo(info){
    return `
    <div id="menu__info">
        <h1 id="menu__name">${info.name}</h1>
        <h2 id="menu__date"> ${formatData(info.day,info.month,info.year)}</h2>
        <h2 id="menu__price">${info.price} грн</h2>

    </div>
    `
}
function renderMenuBody(ingridients){
    let menuBody = document.createElement("div");
    menuBody.setAttribute("id","menu__body");

    for(let item of ingridients){
        menuBody.insertAdjacentHTML("beforeend",createMenuItem(item))
    }
    return menuBody;

}
function createMenuItem(item){
    return `
        <div class="menu__item">
            <ul class="item__info">
                <li class="info__field"><span class="item__standOut">Назва:</span> ${item.ingridient_name}</li>
                <li class="info__field"><span class="item__standOut">Ціна:</span>  ${item.ingridient_price} (грн)</li>
                <li class="info__field"><span class="item__standOut">Вага:</span>  ${item.ingridient_weight} (гр)</li>
            </ul>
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
 