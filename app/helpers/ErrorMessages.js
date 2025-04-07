// 403 - forbidden resource
// 409 - conflict with server state
// 404 - not found
// 500 - internal server error

class DetailedError extends Error{
    constructor(message,code){
        super(message)
        this.code = code;
    }
}

export let idValidityError =  new DetailedError("У Вас немає доступу до користувачів, дані яких Ви намагаєтесь змінити!",403);
export let timeError =  new DetailedError("Нажаль замовляти після 9 години не можна!",409);
export let scriptError = function (e){
    return `Сталася помилка на користувацькій частині, повідомте про неї адміністратора! \n Назва помилки: ${e.name}\n Текст помилки: ${e.message}\n Причина помилки: ${e.cause}`
}

export let loginError = new DetailedError("Неправильний логін або пароль!",404)
export let unforseenError = new DetailedError("Йой, сталася непередбачувана помилка на сервері, повідомте про неї адміністратора!",500)
export let userTypeError = new DetailedError("Такого типу користувача не існує!",404)
export let accessError = new DetailedError("У вас немає доступу до даної сторінки!",403)
export let successMessage = new DetailedError("Ваш запит успішно опрацьовано!",200)
export let invalidPasswordError = new DetailedError("Неправильний пароль!",404)

export let weekendForbiddenError = new DetailedError("Нажаль замовляти на вихідні не можна!", 409)
export let userNotFoundError = new DetailedError("Такого користувача не знайдено!",404);

class ServerError extends Error{
    constructor(message){
        super(message);
        this.serverError = true;
    }
}

class ScriptWarning extends Error{
    constructor(message){
        super(message);
        this.ScriptWarning = true;
    }
}
/**
 * Formats server errors so they contain an addtional field, indication that they occured on server
 */

export async function formatErrors(response){
    return new ServerError(await response.text())
}

/**
 * Indicates that a message is not an error, but a warning that should not be displayed with an andvice to report it to admin
 */

export function formatSciptWarning(message){
    return new ScriptWarning(message);
}

/**
 * Differentiates server errors from script errors. Then creates a place between <header> and <main>, where info about those errors will be inserted.
 * @param {Error} err 
 * @param {Document} document 
 */

export function handleErrors(err,document){
    let error = "";
    if(err.serverError || err.ScriptWarning){
        error = err.message;
    }else{
        console.error(err);
        error = scriptError(err);
    }
    document.querySelector("#errorMessage")?.remove();

    let placeWrapper = document.createElement("div");
    placeWrapper.setAttribute("id","errorMessage")

    let body = document.createElement("div");
    body.setAttribute("id","errorBody")

    let text = document.createElement("p");
    text.innerHTML = error.replace(/\n/g,"<br>");;
    body.appendChild(text);

    let button = document.createElement("button");
    button.innerText = "X";
    button.addEventListener("click",(event)=>{
        placeWrapper.remove()
    })
    body.appendChild(button)
    placeWrapper.appendChild(body);
    document.querySelector("main").insertAdjacentElement("beforebegin",placeWrapper)
}


/**
 * Sets up error handling on client side
 */

export function setUpErrorHandling(window){
    window.addEventListener("error",function(e){
        handleErrors(e.error,document)

    })
    window.addEventListener("unhandledrejection",function(e){
        handleErrors(e.reason,document)    
    })
}