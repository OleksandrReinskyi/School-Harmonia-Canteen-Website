import { scriptError } from "../../../helpers/ErrorMessages.js";
import { formatData } from "../../../helpers/Helpers.js";

let {Document,Table,Paragraph, TextRun,TableRow,TableCell, HeadingLevel, AlignmentType} = window.docx;
/**
 * ----- WARNING -----
 * This script doesn't send all of the changes immediately to server, it sends them in group when user clicks "refresh menu" button.
 */

let {ingridients,menu,allIngridients} = window.serverData;

class Helpers{
    /**
     * Makes data more convenient to search
     * @param {Array} data 
     * @returns {Object}
     */
    static normalizeData(data){
        let obj = {};
        for(let i of data){
            obj[i.id] = i;
        }
        return obj
    }

    /**
     * Sends a request and alerts a success message or throws an error
     * @param {Array | Object} data 
     * @param {Object} date 
     * @param {Integer} menuId - id of menu
     * @param {String} type - type of request
     * @param {String} path - url of request
     */
    static async sendIngridientRequest(data,date,menuId,type,path) {
        let obj = {
            data:data,
            date:date,
            menuId:menuId
        }

        let response = await fetch(path,{
            method:type,
            body:JSON.stringify(obj),
            headers:{
                "Content-Type":"application/json;charset=utf-8"
            }
        })
        if(response.status != 200){
            throw new Error(await response.text())
        }else{
            alert(await response.text())
        }
    }

    /**
     * Sends a request only that updates a menu. If server returns a newly created menu id, this function returns it. Otherwise returns undefined.
     * @param {Object} info - current info about the object
     * @returns {Integer | undefined}
     */
    static async sendMenuRequest(info){
        let response = await fetch("menu/menuUpdate",{
            method:"POST",
            body:JSON.stringify(info),
            headers:{
                "Content-Type":"application/json;charset=utf-8"
            }
        })
        if(response.status != 200){
            throw new Error(await response.text())
        }
        return (await response.json()).menuId;
    }


    

}

/**
 * These two classes are interconnected with each other
 */

class MenuData{
    constructor(info,startIngridients){
        this.info = info;
        this.view = new MenuView(document.querySelector("#menu__info"),document.querySelector("#menu__body"),this)

        this.updateObj = {};
        this.deleteList = [];
        this.insertList = [];
        this.currentIngridients = [];
        this.startIngridients = startIngridients;
    }

    /**
     * Calculates the price of current menu by suming prices of all of the ingridients present in currentIngridients
     */

    calculatePrice(){
        let newPrice = 0;
        for(let i of this.currentIngridients){
            newPrice = (newPrice*100 + i.price*100)/100; // avoid floating number error
        } 
        this.info.price = newPrice;
        this.view.renderMenuInfo();
    }

    /**
     * Renders all ingridients to the page
     */

    RenderAll(){
        this.view.menuBody.innerHTML = "";
        this.currentIngridients.forEach((item)=>{
            item.view.render();
            this.view.menuBody.insertAdjacentElement("beforeend",item.view.menuItem)
        })
    }

    /**
     * Based on array with ingridients with an appropriate data schema (according to IngridientData class) creates objects that represent these ingridients
     * @param {Array} arr - Array[Object{id,_name,photo,price,weight}]
     */

    createIngridients(arr){
        for(let ingr of arr){
            let ingrData = new IngridientData(ingr,this);
            ingrData.createView()
            this.currentIngridients.push(ingrData);
        }
    }

    /**
     * Handles adding a new ingridient to a menu. 
     * @param {Object} ingr - ingridient Object {id,_name,photo}
     */
    addIngridient(ingr){
        for(let i of this.currentIngridients){ // cheks if there's already such an ingridient 
            if (i.id == ingr.id){
                return;
            }
        }
        let ingrData = new IngridientData(ingr,this);
        ingrData.createView() 
        this.currentIngridients.push(ingrData)

        let startIndex = this.startIngridients.findIndex((val)=>{return val.id==ingrData.id});
        if(startIndex == -1){ // if such an ingridient wasn't present in this menu from the start, it is pushed to insertList
            this.insertList.push(ingrData.id)
        }

        let deleteIndex = this.deleteList.findIndex((val)=>{return val==ingrData.id});
        if(deleteIndex != -1){ //If such an ingridient was deleted earlier, it gets removed from deleteList
            this.deleteList.splice(deleteIndex,1);
        }
    }

    /**
     * Sends all requests to servers;
     */
    async sendAllRequests(){ 
        try {
            let menuId = await Helpers.sendMenuRequest(this.info) || this.info.id; //menuId has the value of menuId in server response if there was no menu on this date (so it was created on server) or the value of current menuId 

            if(this.insertList.length!=0) await Helpers.sendIngridientRequest(this.insertList,this.info.date,menuId,"PUT", "/menu/ingridientsUpdate");
    
            if(this.deleteList.length!=0) await  Helpers.sendIngridientRequest(this.deleteList,this.info.date,menuId,"DELETE", "/menu/ingridientsUpdate");
    
            if(Object.keys(this.updateObj).length!=0) await Helpers.sendIngridientRequest(this.updateObj,this.info.date,menuId,"POST", "/menu/ingridientsUpdate");  
        } catch (error) {
            alert(error.message)
        }
       
    }

}

class MenuView{
    constructor(menuInfo,menuBody,menuData){
        this.menuInfo = menuInfo;
        this.menuData = menuData
        this.menuBody = menuBody;
    }

    /**
     * Renders data for menu and inserts it into menuInfo
     */

    renderMenuInfo(){
        let date = this.menuData.info.date;
        this.menuInfo.innerHTML = "";
        let contents = `
                            <h1 id="info__date">Дата: ${formatData(date.day,date.month,date.year)}</h2>
                            <label for="">
                                Назва:<input type="text" required name="name" id="info__name" value="${this.menuData.info._name}"> 
                            </label>
                            <p id="info__price"> Ціна: ${this.menuData.info.price}</p>`
       this.menuInfo.insertAdjacentHTML("afterbegin",contents);
       this.menuInfo.querySelector("#info__name").addEventListener("input",(event)=>{this.inputName(event,this)})
    }

    /**
     * Changes the name of menu when the user inputs something to an appropriate input
     */
    inputName(event,obj){
        let value = event.target.value;
        obj.menuData.info._name = value;
    }
}

/**
 * These two classes are interconnected with each other either + ingridientData class is "the main one" and it holds a link to the menu this ingridient is in;
 */

class IngridientView {
    constructor(data){
        this.id = 0;
        this.dataClass = data;
        this.menuItem = document.createElement("div");
        this.menuItem.classList.add("menu__item")
    }

    /**
     * Renders the view of an ingridient
     */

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
        this.menuItem.querySelector(".item__price").addEventListener("input",(event)=>{this.inputValue(event,this)});
        this.menuItem.querySelector(".item__weight").addEventListener("input",(event)=>{this.inputValue(event,this)}); 
        this.menuItem.querySelector(".item__delete").addEventListener("click",(event)=>{this.delete(event,this)}); 
    }

    /**
     * Handles deletion of an ingridient when the user presses "delete key"
     */

    delete(event,obj){
        let id = obj.dataClass.id;
        let menu = this.dataClass.menu;
        
        let insertIndex = menu.insertList.findIndex((val)=>{return val==id});
        let deleteIndex =  menu.deleteList.findIndex((val)=>{return val==id});

        if(insertIndex != -1){ // if there's such an ingridient in insert list, remove it from it
            menu.insertList.splice(insertIndex,1)
        }else if (deleteIndex != -1){ // if there's for some reason an element in delete list, skip
            return
        }else{ // if there's an element in currentIngridients, push its id to deleteList
            menu.deleteList.push(id)
        }

        let currentIndex = menu.currentIngridients.findIndex((val)=>{return val.id == id});
        menu.currentIngridients.splice(currentIndex,1);
        delete menu.updateObj[id]
        this.menuItem.remove(); //remove ingridient from view

        menu.calculatePrice() // recalculate the price
    }

    /**
     * Allows the user to enter only float data with only 2 chars after decimal point. Triggered when the input in each ingridient is changed. 
     */
    inputValue(event,obj){
        let value = event.target.value;

        value = value.replace(/[^0-9.]/g, ""); 
        let parts = value.split(".");
        if (parts.length >= 2) {
            let afterDot = parts[1].slice(0,2);
            value = parts[0] + "." + afterDot;
        }
        event.target.value = value;
        obj.dataClass.changeInfo(Number(value), event.target.getAttribute("name"));
        this.dataClass.menu.calculatePrice()
    }
}

class IngridientData {
    constructor({_name,id,photo,price=0,weight=0},menu){
        this._name=_name;
        this.id=id;
        this.photo = photo;
        this.price = price;
        this.weight = weight

        this.view = null;
        this.menu = menu;
    }
    
    /**
     * Changes price or weight of this ingridient and adds this change to updateObj 
     * @param {Float} value 
     * @param {String} type 
     */
    changeInfo(value,type){
        if(type == "price"){
            this.price = value;
            this.menu.updateObj[this.id] = {
                ...this.menu.updateObj[this.id],
                price: this.price,
            }
        }else{
            this.weight = value;
            this.menu.updateObj[this.id] = {
                ...this.menu.updateObj[this.id],
                weight: this.weight,
            } 
        }

    }
    createView(){
        this.view = new IngridientView(this);
    }
}

function makeDefaultText(text){
    return new TextRun({
        text:text,
        font: "Times New Roman",
        size: 28,
        bold: true,      
    })
}

function exportMenuInWord(){
    const table = new Table({
        rows:[
            new TableRow()
        ]
    })
    const admitParagraph = new Paragraph({
        children:[
            makeDefaultText("ЗАТВЕРДЖУЮ\n_______________ ФОП")
        ],
        alignment: AlignmentType.LEFT
    })
    const acceptParagraph = new Paragraph({
        children:[
            makeDefaultText("ПОГОДЖЕНО\n_______________ ДИРЕКТОР")
        ],
        alignment: AlignmentType.RIGHT
    })
    const menuTitle = new Paragraph({children:[
        makeDefaultText("МЕНЮ")
    ]});
    const date = new Paragraph();
    const cokkerSignature = new Paragraph();

}

window.addEventListener("load",(event)=>{
    try {
        let menuElem = new MenuData(menu,ingridients);
        menuElem.createIngridients(ingridients);
        menuElem.calculatePrice()
        menuElem.RenderAll()
        allIngridients = Helpers.normalizeData(allIngridients)
        
        
        let addIngridientButton = document.querySelector("#form__add-ingridient");
        let formIngridient = document.querySelector("#form__ingridients");
        let formSubmit = document.querySelector("#form__submit");
        
        addIngridientButton.addEventListener("click",(event)=>{
            event.preventDefault();
            let ingr = formIngridient.value;
            menuElem.addIngridient(allIngridients[ingr]);
            menuElem.RenderAll();
        })
        console.log(menuElem.currentIngridients)
        formSubmit.addEventListener("click",(event)=>{
            event.preventDefault();
            menuElem.sendAllRequests();
        }) 
    } catch (error) {
        alert(scriptError(error))
    }

    
})
