import { formatData } from "../../../helpers/Helpers.js";
/**
 * Rendering data about the menu that is already in DB.
 * Ingridients - are the ones that are currently in this menu (meaning they have price and weight fields)
 * All ingridients - are all the ones that are available in ingridient table (without that fields)
 */

/**
 * ----- WARNING -----
 * This script doesn't send all of the changes immediately to server, it sends them in group when user clicks "refresh menu" button.
 */

let {ingridients,menu,date,allIngridients} = window.serverData;
console.log(ingridients)

class MenuData{
    static updateObj = {};
    static deleteList = [];
    static insertList = [];
    static currentIngridients = [];

    constructor(info,date){
        this.info = info;
        info.price = 0;
        this.date = date;  
        this.view = new MenuView(document.querySelector("#menu__info"),document.querySelector("#menu__body"),this)

    }

    changePrice(newPrice){
        this.price = newPrice;
        this.view.renderMenuInfo();
    }

    RenderAll(){
        this.view.menuBody.innerHTML = "";
        MenuData.currentIngridients.forEach((item)=>{
            item.view.render();
            this.view.menuBody.insertAdjacentElement("beforeend",item.view.menuItem)
        })
    }
    makeRequest(){

    }

    createIngridients(arr){
        for(let ingr of arr){
            let ingrData = new IngridientData(ingr);
            ingrData.createView()
            MenuData.currentIngridients.push(ingrData);
        }
    }
    addIngridient(ingr){
        let ingrData = new IngridientData(ingr);
        ingrData.createView()
        MenuData.currentIngridients.push(ingrData)
        MenuData.insertList.push(ingrData.id)
    }

}

class MenuView{
    constructor(menuInfo,menuBody,menuData){
        this.menuInfo = menuInfo;
        this.menuData = menuData
        this.menuBody = menuBody;
    }
    renderMenuInfo(){
        menuInfo.innerHTML = "";
        let contents = `
                            <h1 id="info__date">Дата: ${formatData(this.menuData.date.day,this.menuData.date.month,this.menuData.date.year)}</h2>
                            <label for="">
                                Назва:<input type="text" required name="name" id="info__name" value="${this.menuData.info._name || ""}"> 
                            </label>
                            <p id="info__price"> Ціна: ${this.menuData.info.price || ""}</p>`
        menuInfo.insertAdjacentHTML("afterbegin",contents);
    }

}




class IngridientView {
    constructor(data){
        this.id = 0;
        this.dataClass = data;
        this.menuItem = document.createElement("div");
        this.menuItem.classList.add("menu__item")
    }
    render(){
        this.menuItem.innerHTML = "";
        let contents = `
            <div class="item__container">
                <img src="${this.dataClass.photo}" alt="" class="item__img">
                <p class="item__name">${this.dataClass._name}</p>
                <form class="item__info">
                    <label> Ціна: <input type="text" required name="price" required class="item__price" value="${this.dataClass.price}"></label>
                    <label> Вага (у грамах): <input type="text" name="weight" required class="item__weight" value="${this.dataClass.weight}"></label>
                </form>
                <button class="item__delete" type="button">Видалити елемент з меню</button>
            </div> `;
        this.menuItem.insertAdjacentHTML("beforeend",contents)
        this.menuItem.querySelector(".item__price").addEventListener("input",(event)=>{this.inputPrice(event,this)});
        this.menuItem.querySelector(".item__weight").addEventListener("input",(event)=>{this.inputPrice(event,this)}); 
        this.menuItem.querySelector(".item__delete").addEventListener("click",(event)=>{this.delete(event,this)}); 
    }
    delete(event,obj){
        let id = obj.dataClass.id;
        let insertIndex = MenuData.insertList.findIndex((val)=>{return val==id});
        let deleteIndex =  MenuData.deleteList.findIndex((val)=>{return val==id});
        if(insertIndex != -1){ // if there's such an ingridient in insert list, just remove it from view 
            this.menuItem.remove();
            MenuData.slice(insertIndex,1)
        }else if (deleteIndex != -1){
            return
        }else{
            let currentIndex = MenuData.currentIngridients.findIndex((val)=>{return val.id == id});
            MenuData.currentIngridients.splice(currentIndex,1);
            this.menuItem.remove();
            console.log(MenuData.currentIngridients)
        }
    }

    inputPrice(event,obj){
        let target = event.target;
        target.value = target.value.match(/^\d+\.\d+$/g) ? target.value : "0"  // rework
        obj.dataClass.changeInfo(Number(target.value), target.getAttribute("name"));
    }
}



class IngridientData {
    constructor({_name,id,photo,price=0,weight=0}){
        this._name=_name;
        this.id=id;
        this.photo = photo;
        this.price = price;
        this.weight = weight

        this.view = null;
    }
    
    changeInfo(value,type){
        if(type == "price"){
            this.price = value;
            MenuData.updateObj[this.id] = {
                ...MenuData.updateObj[this.id],
                price: this.price,
            }
        }else{
            this.weight = value;
            MenuData.updateObj[this.id] = {
                ...MenuData.updateObj[this.id],
                weight: this.weight,
            } 
        }

    }
    createView(){
        this.view = new IngridientView(this);
    }
}


let menuElem = new MenuData(menu,date);
menuElem.createIngridients(ingridients);
menuElem.RenderAll()
console.log(MenuData.currentIngridients)






// let normalizedStartIngridients = normalizeData(ingridients);
// let normalizedAllIngridients = normalizeData(allIngridients);


// // Contains ids of ingridients in current menu in array. Is not passed to functions

// let currentIngridients = {};

// for(let i in normalizedStartIngridients){
//     currentIngridients[i] = {
//         price: normalizedStartIngridients[i].price,
//         weight: normalizedStartIngridients[i].weight
//     }
// }

// /**
//  * Returns data the next way: {idOfItem:{itsInfo}}
//  * @param {Array} data 
//  * @returns {Object}
//  */

// function normalizeData(data){
//     let obj = {};
//     for(let i of data){
//         obj[i.id] = i;
//     }
//     return obj
// }

// /**
//  * If there's no menu assigned, redners only menu info with empty values for price and name.
//  */

// function renderMenu(){
//     if(menu){
//         renderMenuInfo(menu,date)
//         renderBody()
//     }else{
//         renderMenuInfo({},date)
//     }
// }

// /**
//  * Renders menu info. Price is calculated after based on ingridients price
//  */

// function renderMenuInfo({_name = ""},date){

//     let menuInfo = `<section id="menu__info">
//                         <h1 id="info__date">Дата: ${formatData(date.day,date.month,date.year)}</h2>
//                         <label for="">
//                             Назва:<input type="text" required name="name" id="info__name" value="${_name}"> 
//                         </label>
//                         <p info__price> Ціна: </p>
//                     </section>`
//     menuCurrent.insertAdjacentHTML("afterbegin",menuInfo);
// }





// function createItem(item,{price,weight}){
//     return `<div class="menu__item" data-itemid="${item.id}">
//     <div class="item__container">
//         <img src="${item.photo}" alt="" class="item__img">
//         <p class="item__name">${item._name}</p>
//         <form class="item__info">
//             <label> Ціна: <input type="text" required name="price" class="item__price" value="${price}"></label>
//             <label> Вага (у грамах): <input type="text" name="weight" required class="item__weight" value="${weight}"></label>
//         </form>
//         <button class="item__delete" type="button">Видалити елемент з меню</button>
//     </div>
// </div> `;
// }

// /**
//  * Renders ingridients present in menu based on information in all ingridients object. If there's also such an ingridient in current menu - renders also its price and weight. 
//  */

// function renderBody(){   
//     menuBody.innerHTML = "";
//     for(let item in currentIngridients){
//         menuBody.insertAdjacentHTML("beforeend",createItem(normalizedAllIngridients[item],currentIngridients[item]))
//     }
// }

// /**
//  * Deletes item from view and from array. 
//  */

// function deleteItem(event){
//     let target = event.target;
//     let parent = target.closest(".menu__item");
//     let id = parent.getAttribute("data-itemid");

//     if(currentIngridients[id]){
//         delete currentIngridients[id];
//         parent.remove();
//     }
// }

// /**
//  * Adds an ingridients to array and to the view. Rerendres the body afterwards
//  */

// function updateBody(event){
//     event.preventDefault();
//     let selectedIngridient = (document.querySelector("#form__ingridients")).value;
//     if(currentIngridients[selectedIngridient]){
//         return;
//     }
//     currentIngridients[selectedIngridient] = {price:0,weight:0};
//     renderBody()
// }



// /**
//  * Sending request logic  
//  */

// async function prepareAndSendRequest(event){
//     event.preventDefault()
//     let nameInputValue = (document.querySelector("#info__name")).value;
//     let priceInputValue = (document.querySelector("#info__price")).value;


//     //Check for menu updates
    
//     let updateInfo;

//     if(nameInputValue !== menu._name || priceInputValue!= menu.price){
//         updateInfo = {};
//         updateInfo.name=nameInputValue;
//         updateInfo.price=priceInputValue;
//     }


//     //Update weight and price 

//     document.querySelectorAll(".item__price").forEach((item)=>{
//         let parent = target.closest(".menu__item");
//         let id = parent.getAttribute("data-itemid");

//         currentIngridients[i].price = item.value;
//     })

//     document.querySelectorAll(".item__weight").forEach((item)=>{
//         let parent = target.closest(".menu__item");
//         let id = parent.getAttribute("data-itemid");

//         currentIngridients[i].weight = item.value;
//     })

//     //Check for ingridients updates

//     let deleteObj = {deleteIngridients:[]}
//     let insertObj = {insertIngridients:[]}
//     let updateObj = {updateIngridients:[]}

//     let startIngridients = Object.keys(normalizedStartIngridients);

//     for(let i in currentIngridients){ // checks for new elements (not present in startIngr and present in currIngr)
//         let startItem = normalizedStartIngridients[i];
//         let currentItem = currentIngridients[i];
//         if(startItem){
//             if(startItem.price != currentItem.price || startItem.weight != currentItem.weight){
//                 updateObj.updateIngridients.push({id:i,price:currentItem.price,weight:currentItem.weight})
//             }
//         }else{
//             insertObj.insertIngridients.push(currentIngridients[i]);
//         }
//     }

//     for(let i in currentIngridients){ // cheks for deleted elements (presetn in startIng and not present in currIngr)
//         if(Object.keys(currentIngridients).findIndex((item)=>{return item==startIngridients[i]}) == -1){
//             deleteObj.deleteIngridients.push(i);
//         }else{
//             continue;
//         }
//     }

//     if(updateInfo) await sendRequest(updateInfo,"POST","/menu/menuUpdate");

//     if(insertObj.insertIngridients.length!=0) await sendRequest(insertObj,"PUT", "/menu/ingridientsUpdate");
//     if(deleteObj.deleteIngridients.length!=0) await sendRequest(deleteObj,"DELETE", "/menu/ingridientsUpdate");
//     if(updateObj.updateIngridients.length!=0) await sendRequest(updateObj,"POST", "/menu/ingridientsUpdate")

// }

// async function sendRequest(obj,type,path) {
//     let info = {date:date,menuId: menu.id ? menu.id : null};
//     obj.info = info;

//     let response = await fetch(path,{
//         method:type,
//         body:JSON.stringify(obj),
//         headers:{
//             "Content-Type":"application/json;charset=utf-8"
//         }
//     })
//     if(response.status != 200){
//         alert(await response.text())
//     }else{
//         if(type == "POST" && !menu.id){
//             menu.id = await response.text();
//         }else{
//             alert(await response.text())
//         }
//     }
// }


// /*
//  * Adding listeners after DOM is loaded
//  */


// let buttonFormSubmit = document.querySelector("#form__submit");
// let buttonAddIngridient = document.querySelector("#form__add-ingridient");

// document.addEventListener("DOMContentLoaded",renderMenu)

// buttonFormSubmit.addEventListener("submit",prepareAndSendRequest)
// buttonAddIngridient.addEventListener("click",updateBody)

// window.addEventListener("click",(event)=>{
//     if(event.target.classList.contains("item__delete")){
//         deleteItem(event);
//     }
// })