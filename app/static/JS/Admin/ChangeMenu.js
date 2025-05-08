import { checkForRedirect, displaySuccess, formatErrors, formatSciptWarning, menuPriceError, setUpErrorHandling } from "../../../helpers/ErrorMessages.js";
import { formatData, formatDecimalInput } from "../../../helpers/Helpers.js";

/**
 * ----- WARNING -----
 * This script doesn't send all of the changes immediately to server, it sends them in group when user clicks "refresh menu" button.
 */

let {Document,Table,Paragraph, TextRun,TableRow,TableCell, HeadingLevel, AlignmentType, VerticalAlign,Packer,WidthType, TableBorders} = window.docx; // webpack assigns this one to window only if the .bundle.js file is included into html through <script>  

let {ingridients,menu} = window.serverData;
class Helpers{
    /**
     * Makes data more convenient to search
     * @param {Array} data 
     * @returns {Object}
     */
    static normalizeData(data){
        let arr = [];
        for(let i of data){
            arr.push({_name:i._name,price:i.price,weight:i.weight})
        }
        return arr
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
            credentials:"include",
            headers:{
                "Content-Type":"application/json;charset=utf-8"
            }
        })
        checkForRedirect(response,window);

        if(!response.ok){
            throw await formatErrors(response)
        }else{
            displaySuccess(await response.text(),document)
            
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
        checkForRedirect(response,window);

        if(!response.ok){
            throw await formatErrors(response)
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
    constructor(info){
        this.info = info;
        this.view = new MenuView(document.querySelector("#menu__info"),document.querySelector("#menu__body"),this)
        this.info.ingridientsPrice = 0;
        this.currentIngridients = [];

    }

    /**
     * Calculates the price of current menu by suming prices of all of the ingridients present in currentIngridients
     */

    calculatePrice(){
        let newPrice = 0;
        for(let i of this.currentIngridients){
            newPrice = (newPrice*100 + i.price*100)/100; // avoid floating number error
        }
        if(newPrice == 0){ // eg. if ingridients are left blank 
            this.info.ingridientsPrice = null;
            this.view.renderMenuInfo();
            return;
        }; 
        this.info.ingridientsPrice = newPrice;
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
     * @param {Array} arr - Array[Object{id,_name,price,weight}]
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
     * @param {Object} ingr - ingridient Object {id,_name}
     */
    addIngridient(){
        let ingrData = new IngridientData({},this);
        ingrData.createView() 
        this.currentIngridients.push(ingrData)
    }

    /**
     * Sends all requests to servers;
     */
    async sendAllRequests(){ 
        if(this.info.price != this.info.ingridientsPrice && this.info.ingridientsPrice) throw formatSciptWarning(menuPriceError.message + `\n Потрібна ціна: ${this.info.price}`);

        this.info.id =  await Helpers.sendMenuRequest(this.info); //menuId has the value of menuId in server response if there was no menu on this date (so it was created on server) or the value of current menuId 

        let currentFormatted = Helpers.normalizeData(this.currentIngridients)
        await Helpers.sendIngridientRequest(currentFormatted,this.info.date,this.info.id,"POST", "/menu/ingridientsUpdate");
        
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
            <h2 class="form__title">Зміна меню</h2>
            <div class="form__block">
                <input type="text" class="form__input" required name="name" id="info__name" value="${this.menuData.info._name}" placeholder="Введіть назву"> 
            </div>
            <div id="info__data" >
                <h3 id="info__price">Ціна: ${this.menuData.info.price}</h3>
                <h3 id="info__date"> ${formatData(date.day,date.month,date.year)}</h3>
            </div>
            
            
            `
            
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
        this.menuItem.classList.add("form__block")

    }

    /**
     * Renders the view of an ingridient
     */

    render(){
        this.menuItem.innerHTML = "";
        let contents = `

            <form class="item__info">
                <div class="form__sub-block">
                    <label class="form__label">Назва:</label>
                    <input type="text" required name="name" required class="item__name form__input" value="${this.dataClass._name}">
                </div>
                <div class="form__sub-block">
                    <label class="form__label"> Ціна: </label>
                    <input type="text" required name="price" required class="item__price form__input" value="${this.dataClass.price}">
                </div>

                <div class="form__sub-block">
                    <label class="form__label"> Вага (у грамах): </label>
                    <input type="text" name="weight" required class="item__weight form__input" value="${this.dataClass.weight}">
                </div>
            </form>
            <button class="item__delete" type="button">Видалити</button>`;

        this.menuItem.insertAdjacentHTML("beforeend",contents)

        this.menuItem.querySelector(".item__price").addEventListener("input",(event)=>{this.changePrice(event,this)});
        this.menuItem.querySelector(".item__weight").addEventListener("input",(event)=>{this.changeWeight(event,this)}); 
        this.menuItem.querySelector(".item__delete").addEventListener("click",(event)=>{this.delete(event,this)}); 
        this.menuItem.querySelector(".item__name").addEventListener("input",(event)=>{this.changeName(event,this)}); 
    }

    /**
     * Handles deletion of an ingridient when the user presses "delete key"
     */

    delete(event,obj){
        let id = obj.dataClass.id;
        let menu = obj.dataClass.menu;

        let currentIndex = menu.currentIngridients.findIndex((val)=>{return val.id == id});
        menu.currentIngridients.splice(currentIndex,1);
        this.menuItem.remove(); //remove ingridient from view

        menu.calculatePrice() // recalculate the price
    }

    /**
     * Allows the user to enter only float data with only 2 chars after decimal point. Triggered when the input in each ingridient is changed. 
     */


    changePrice(event,obj){
        event.target.value = formatDecimalInput(event.target.value);
        obj.dataClass.price = event.target.value;
        obj.dataClass.menu.calculatePrice()
    }
    changeWeight(event, obj){
        event.target.weight = formatDecimalInput(event.target.value);
        obj.dataClass.weight = event.target.value;
    }
    changeName(event,obj){
        obj.dataClass._name = event.target.value;
    }
}

class IngridientData {
    static id = 0;
    constructor({ingridient_name="",ingridient_price=0,ingridient_weight=0},menu){
        this.id = IngridientData.id++;
        this._name= ingridient_name;
        this.price = ingridient_price;
        this.weight = ingridient_weight

        this.view = null;
        this.menu = menu;
    }
    
    /**
     * Changes price or weight of this ingridient and adds this change to updateObj 
     * @param {Float} value 
     * @param {String} type 
     */

    createView(){
        this.view = new IngridientView(this);
    }
}



async function setUpDocument(event){
    let menuElem = new MenuData(menu,ingridients);
    menuElem.createIngridients(ingridients);
    menuElem.calculatePrice()
    menuElem.RenderAll()
    
    
    let addIngridientButton = document.querySelector("#add-ingridient__button");
    let formSubmit = document.querySelector("#form__submit");
    let menuExport = document.querySelector("#menu__export");
    
    addIngridientButton.addEventListener("click",(event)=>{
        event.preventDefault();
        menuElem.addIngridient();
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
}


setUpErrorHandling(window)



window.addEventListener("DOMContentLoaded",setUpDocument)
