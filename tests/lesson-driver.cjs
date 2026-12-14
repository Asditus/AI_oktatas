'use strict';

const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const base=process.env.TEACHAI_TEST_URL||pathToFileURL(path.resolve('.')+path.sep).href;
const lesson=new URL('TeachAI/index.html',base).href;
const local=base.startsWith('file:');
function launch(cpu=false){
  return chromium.launch({channel:process.env.CHANNEL||undefined,args:cpu?['--disable-webgl']:[]});
}
module.exports={launch,base,lesson,local};
