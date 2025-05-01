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
    dev:{
        generalFiles: [".env",
            "db/*",
            "logs/*",
            "package.json"],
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
    },
    dist:{
        dist: ["../dist"],
        imagesFolder:[`${this.dist.dist}/app/static/imgs`],
        appFolder:[`${this.dist.dist}/app`],
        cssFolder:[`${this.dist.dist}/app/static/CSS`],

    }


}

function buildGeneralFiles(){
    return src(paths.dev.generalFiles,{base:"."})
    .pipe(dest(paths.dist.dist))
    
}

function buildHTMLFiles(){
    return src(paths.dev.htmlFiles,{base:"app"})
    .pipe(dest(paths.dist.appFolder)) 
}

function buildJSServerFiles(){
    return src(paths.jsServerFiles,{base:"dist"})
    .pipe(uglify())
    .pipe(dest(paths.dist.appFolder))
}

function buildCssFiles(){
    return src(paths.cssFiles)
    .pipe(autoPrefixer({overrideBrowserlist:["last 5 version"]}))
    .pipe(cleanCss())
    .pipe(dest(paths.dist.cssFolder))
}

function buildImages(){
    return src(paths.dev.images,{encoding:false})
    .pipe(dest(paths.dist.imagesFolder))
}

function cleanDist(){
    return src(paths.dist,{allowEmpty:true,read:false})
    .pipe(clean({force:true}))
}


// --------- SCSS to CSS convertion into dev folder ----------------

function cleanCSSFolder(){
    return src(paths.dev.cssFolder,{allowEmpty:true,read:false})
    .pipe(clean())
}

function convertCSSFiles(){
    return src(paths.dev.scssFiles,{base:"app/static/SCSS"})
    .pipe(scss({outputStyle:"compressed"}).on("error",scss.logError))
    .pipe(dest(paths.dev.cssFolder))
}

function watching(){
    watch(paths.dev.scssFiles,series(cleanCSSFolder,convertCSSFiles))
}





export let build = series(cleanDist,parallel(buildGeneralFiles,buildJSServerFiles,buildHTMLFiles,buildCssFiles,buildImages))
export let watchDev = watching;