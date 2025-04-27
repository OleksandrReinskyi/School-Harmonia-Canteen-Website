import clean from "gulp-clean"
import {src,dest, series, parallel, watch} from "gulp"

import gulpScssImport from "gulp-sass"
import * as scssImport from "sass"

import uglifyImport from "gulp-uglify-es"
import cleanCss from "gulp-clean-css"
import autoPrefixer from "gulp-autoprefixer"


const uglify = uglifyImport.default
const scss = gulpScssImport(scssImport);

const paths = {
    generalFiles: [".env",
        "db/*",
        "logs/*",
        "package.json"],
    dist: ["../dist"],
    htmlFiles: ["app/views/*.ejs",
        "app/views/**/*.ejs"],
    jsServerFiles: [
        "app/**/**/*.js",
        "app/**/*.js",
        "index.js"
    ],
    cssFiles: ["app/static/CSS/*.css", "app/static/CSS/**/*.css"],
    cssFolder:["app/static/CSS"],
    scssFiles: ["app/static/SCSS/*.scss","app/static/SCSS/**/*.scss"],
    images : ["app/static/imgs/*.png"]

}

function buildGeneralFiles(){
    return src(paths.generalFiles,{base:"."})
    .pipe(dest(paths.dist))
    
}

function buildHTMLFiles(){
    return src(paths.htmlFiles,{base:"app"})
    .pipe(dest(paths.dist+"/app")) 
}

function buildJSServerFiles(){
    return src(paths.jsServerFiles,{base:"dist"})
    .pipe(uglify())
    .pipe(dest(paths.dist+"/app"))
}

function buildCssFiles(){
    return src(paths.cssFiles)
    .pipe(autoPrefixer({overrideBrowserlist:["last 5 version"]}))
    .pipe(cleanCss())
    .pipe(dest(paths.dist+"/app/static/CSS"))
}

function buildImages(){
    return src(paths.images,{encoding:false})
    .pipe(dest(paths.dist+"/"+"app/static/imgs"))
}

function cleanDist(){
    return src(paths.dist,{allowEmpty:true,read:false})
    .pipe(clean({force:true}))
}


// --------- SCSS to CSS convertion into dev folder ----------------

function cleanCSSFolder(){
    return src(paths.cssFolder,{allowEmpty:true,read:false})
    .pipe(clean())
}

function convertCSSFiles(){
    return src(paths.scssFiles,{base:"app/static/SCSS"})
    .pipe(scss({outputStyle:"compressed"}).on("error",scss.logError))
    .pipe(dest(paths.cssFolder))
}

function watching(){
    watch(paths.scssFiles,series(cleanCSSFolder,convertCSSFiles))
}





export let build = series(cleanDist,parallel(buildGeneralFiles,buildJSServerFiles,buildHTMLFiles,buildCssFiles,buildImages))
export let watchDev = watching;