'use strict';

class CourseModule {
 constructor({id,level,minutes,title,summary,intro,activity,handle=()=>{},initial=()=>({}),checks,ready,missing,takeaway,required=true}){
  Object.assign(this,{id,level,minutes,title,summary,intro,activity,handle,initial,checks,ready,missing,takeaway,required});
  Object.freeze(this.checks);
  Object.freeze(this);
 }
 state(progress){
  if(!progress[this.id]?.state?.q)progress[this.id]={state:{...this.initial(),q:{}},completed:false};
  return progress[this.id];
 }
 canFinish(state){
  return Boolean(this.ready(state)&&this.checks.every(id=>state.q[id]?.ok));
 }
 isOpen(modules,progress){
  return modules.every(module=>!module.required||module.level>=this.level||progress[module.id]?.completed===true);
 }
}
if(typeof module!=='undefined')module.exports=CourseModule;
