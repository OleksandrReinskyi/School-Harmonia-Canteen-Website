import { scriptError } from "../../../helpers/ErrorMessages.js";
import { formatData } from "../../../helpers/Helpers.js";

/**
 * ----- WARNING -----
 * This script doesn't send all of the changes immediately to server, it sends them in group when user clicks "refresh menu" button.
 */

let {Document,Table,Paragraph, TextRun,TableRow,TableCell, HeadingLevel, AlignmentType, VerticalAlign,Packer,WidthType, TableBorders} = window.docx; // webpack assigns this one to window only if the .bundle.js file is included into html through <script>  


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

    /**
     * Creates multiple text node if a sign of line break is present in text with default styling.
     * @param {String} text 
     */
    static makeDefaultText(text,bold){

        const lines = text.split("\n").map((line, index) =>{
            return new TextRun({ text: line, bold: bold, font: "Times New Roman", size: 28,break: index > 0 ? 1 : 0 })
        });

        if(lines.length == 1){
            return lines[0];
        }
        return lines;
    }
    
    static makeDefaultCell(text,bold,borders){

        let textNode = Helpers.makeDefaultText(text,bold);
        let children = [];

        if(textNode.length){ // if function returned an array - destructure, otherwise - paste the only text
            children = [...textNode]
        } else{
            children = [textNode];
        }

        return new TableCell({
            children:[ new Paragraph({
                children:children
            })],
            verticalAlign:VerticalAlign.CENTER,
            alignment: AlignmentType.CENTER,
        })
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
            console.log(menuId)
            if(this.insertList.length!=0) await Helpers.sendIngridientRequest(this.insertList,this.info.date,menuId,"PUT", "/menu/ingridientsUpdate");
    
            if(this.deleteList.length!=0) await  Helpers.sendIngridientRequest(this.deleteList,this.info.date,menuId,"DELETE", "/menu/ingridientsUpdate");
    
            if(Object.keys(this.updateObj).length!=0) await Helpers.sendIngridientRequest(this.updateObj,this.info.date,menuId,"POST", "/menu/ingridientsUpdate");  
        } catch (error) {
            alert(error.message)
        }
       
    }


    /**
     * Makes a .word file and downloads it to the user's computer with info of today's menu.
     */

    exportMenuInWord(){
        let nameOfDocument = "Меню на " + formatData(this.info.date.day,this.info.date.month,this.info.date.year)

        // A table with ingridients data
        const table = new Table({ 
            rows:[
                new TableRow({
                    children: [
                        Helpers.makeDefaultCell("Вихід", true),
                        Helpers.makeDefaultCell("Назва страви", true),
                        Helpers.makeDefaultCell("Ціна", true),
                    ]
                }),
                ...(this.renderTableRows())
            ],
            width: {
                size: 100,
                type: WidthType.PERCENTAGE
            }
        })

        // A table with no borders to position correctly some text
        const headerTable = new Table({
            rows:[
                new TableRow({
                    children:[
                        Helpers.makeDefaultCell("ЗАТВЕРДЖУЮ\n_______________ ФОП", true),
                        Helpers.makeDefaultCell("ПОГОДЖУЮ\n_______________ ДИРЕКТОР", true),
                    ]
                })
            ],
            borders: TableBorders.NONE,
            width: {
                size: 100,
                type: WidthType.PERCENTAGE
            }
            
        })

 
        const menuTitle = new Paragraph({children:[
            new TextRun({
                text: "МЕНЮ",
                font: "Times New Roman",
                size: 28,
                bold: true,
                heading: HeadingLevel.HEADING_2     
            }),
        ],
        alignment: AlignmentType.CENTER
        });

        const launchTitle = new Paragraph({children:[
            Helpers.makeDefaultText("Обід",true)
        ],
        alignment:AlignmentType.CENTER});

        const date = new Paragraph({
            children:[
                Helpers.makeDefaultText(`Дата: ${formatData(this.info.date.day,this.info.date.month,this.info.date.year)}`,true)
            ]
        });
        const cookerSignature = new Paragraph({children:[
            Helpers.makeDefaultText("Кухар _______________",true)
        ]});
        const allSum = new Paragraph({
            children:[
                Helpers.makeDefaultText(`Всього: ${this.info.price} грн`)
            ]
        })
        
        const doc = new Document({
            sections:[
                {children:[
                    headerTable,
                    new Paragraph({children:[]}), // these ones act as spaces
                    new Paragraph({children:[]}),
                    new Paragraph({children:[]}),
                    menuTitle,
                    new Paragraph({children:[]}),
                    date,
                    new Paragraph({children:[]}),
                    launchTitle,
                    table,
                    new Paragraph({children:[]}),
                    allSum,
                    new Paragraph({children:[]}),
                    new Paragraph({children:[]}),
                    new Paragraph({children:[]}),
                    cookerSignature,

                ]}
            ]
        })

        // Exports data in blob, then creates a file from it and downloads it
        Packer.toBlob(doc).then((buffer)=>{
            let file = new File([buffer],nameOfDocument,{type:"application/vnd.openxmlformats-officedocument.wordprocessingml.document"})
            const link = document.querySelector("#export__link");
    
            link.href = URL.createObjectURL(file);
            link.download = `${nameOfDocument}.docx`;
            link.click();
        });

        
    }

    renderTableRows(){
        let rows = []
        for(let i of this.currentIngridients){
            rows.push(
                new TableRow({
                    children:[
                        Helpers.makeDefaultCell(String(i.weight),false),
                        Helpers.makeDefaultCell(i._name,false),
                        Helpers.makeDefaultCell(String(i.price),false)
                    ]
                })
            )
        }
        return rows;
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





window.addEventListener("DOMContentLoaded",async (event)=>{ 
    try {
        let menuElem = new MenuData(menu,ingridients);
        menuElem.createIngridients(ingridients);
        menuElem.calculatePrice()
        menuElem.RenderAll()
        allIngridients = Helpers.normalizeData(allIngridients)
        
        
        let addIngridientButton = document.querySelector("#form__add-ingridient");
        let formIngridient = document.querySelector("#form__ingridients");
        let formSubmit = document.querySelector("#form__submit");
        let menuExport = document.querySelector("#menu__export");
        
        addIngridientButton.addEventListener("click",(event)=>{
            event.preventDefault();
            let ingr = formIngridient.value;
            menuElem.addIngridient(allIngridients[ingr]);
            menuElem.RenderAll();
        })

        formSubmit.addEventListener("click",(event)=>{
            event.preventDefault();
            menuElem.sendAllRequests();
        }) 

        menuExport.addEventListener("click",(event)=>{
            event.preventDefault();
            menuElem.exportMenuInWord()
        })
       
    } catch (error) {
        alert(scriptError(error))
        console.error(error)
    }

    
})
