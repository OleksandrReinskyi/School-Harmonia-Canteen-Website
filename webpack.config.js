import path from "path"

const __dirname = process.cwd();

export default {
    entry: {
        "xlsx": "xlsx-js-style",
        "docx": "docx",
    },
    output: {
        path: path.resolve(__dirname, "app/utils"), // Output directory
        filename: "[name].bundle.js", // Generates xlsx.bundle.js & docx.bundle.js
        library: "[name]", // Exposes as global variable (window.xlsx, window.docx)
        libraryTarget: "var", // Output as global variable
    },
    mode: "production", 
    resolve: {
        fallback: {
            fs: false,
            path:false // Prevents errors from requiring "fs" in browser
        },
    },
};