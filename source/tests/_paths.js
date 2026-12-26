/* 測試共用的路徑：先執行 python build.py 產生 source/index.html */
const path=require('path'),os=require('os'),fs=require('fs'),{pathToFileURL}=require('url');
const FILE=path.join(__dirname,'..','index.html'),url=f=>pathToFileURL(f).href;
if(!fs.existsSync(FILE)){console.error('找不到 index.html，請先執行 python build.py');process.exit(1)}
module.exports={FILE,GAME:url(FILE),TMP:os.tmpdir(),url};
