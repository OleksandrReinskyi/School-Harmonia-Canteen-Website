// 401 - unauthorized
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
export let timeError =  new DetailedError("Змінювати статус замовлення після 09:15 не можна!",409);
export let scriptError = function (e){
    return `Сталася помилка на сторінці, повідомте про неї розробника! \n \n Назва: ${e.name}\n Повідомлення: ${e.message}\n \n Причина: ${e.stack}`
}

export let loginError = new DetailedError("Неправильний логін або пароль!",404)
export let unforseenError = new DetailedError("Йой, сталася непередбачувана помилка на сервері, повідомте про неї розробника!",500)
export let userTypeError = new DetailedError("Такого типу користувача не існує!",404)
export let accessError = new DetailedError("У вас немає доступу до даної сторінки!",403)
export let successMessage = new DetailedError("Ваш запит успішно опрацьовано!",200)
export let invalidPasswordError = new DetailedError("Неправильний пароль!",404)

export let weekendForbiddenError = new DetailedError("Нажаль, замовляти на вихідні не можна!", 409)
export let userNotFoundError = new DetailedError("Такого користувача не знайдено!",404);

export let menuPriceError = new DetailedError('Сукупна ціна блюд відріняється від ціни, яку сплачували учні, що не є пільговиками в день створення меню!',409)

export let backupError = new DetailedError("Сталася помилка при резервному копіюванні! Повідомте про це розробника!",500)

export let orderingPastDeadline = new DetailedError("Ви внесли зміни у замовлення після 09:15!\nПовідомте про це працівників їдальні особисто!",200)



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
 * Indicates that a message is not an error, but a warning that should not be displayed with an advice to report it to admin
 */

export function formatSciptWarning(message){
    
    return new ScriptWarning(message);
}

/**
 * Differentiates server errors from script errors. Then creates a place between <header> and <main>, where info about those errors will be inserted.
 * @param {Error} err 
 * @param {Document} document 
 */

export function handleErrors(err,window){
    let error = "";
    if(err.serverError || err.ScriptWarning){
        error = err.message;
    }else{
        console.error(err);
        error = scriptError(err);
    }
    let errMsg = window.document.querySelector("#errorMessage");

    errMsg.querySelector("#error__text").innerHTML = error.replace(/\n/g,"<br>");;
    errMsg.classList.add("active");
}


/**
 * Displays success messages on frontend.
 * @param {String} msg 
 * @param {Node} document 
 */

export function displaySuccess(msg,document){
    let sucMsg = document.querySelector("#successMessage");

    sucMsg.querySelector("#success__text").innerHTML = msg.replace(/\n/g,"<br>");;
    sucMsg.classList.add("active");
}


/**
 * Sets up error handling on client side
 */

export function setUpErrorHandling(window){
    window.addEventListener("error",function(e){
        handleErrors(e.error,window)

    })
    window.addEventListener("unhandledrejection",function(e){
        handleErrors(e.reason,window)    
    })
}

/**
 * Checks if user was redirected. (For cases when jwt expires at the moment of a form request) 
 */

export function checkForRedirect(response,window){
    if(response.redirected){
        window.location.href = response.url;
    }
}