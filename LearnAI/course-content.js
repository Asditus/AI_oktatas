'use strict';

const festival = {
 chat:[
  {text:'A próba a tornateremben lesz.',tokens:['A',' próba',' a',' torna','terem','ben',' lesz','.'],clue:[3,4,5]},
  {text:'A plakátok elkészültek.',tokens:['A',' plakát','ok',' elkészültek','.']},
  {text:'A jelmezek a portán vannak.',tokens:['A',' jelmez','ek',' a',' portán',' vannak','.']}
 ],
 reminder:{text:'A terem a tornaterem.',tokens:['A',' terem',' a',' torna','terem','.'],clue:[3,4]},
 prompt:{text:'Hol lesz a próba?',tokens:['Hol',' lesz',' a',' próba','?']},
 search:[
  {title:'Iskolai fesztivál · eredeti program',source:'Szervezők · október 7.',line:'Nyitás: péntek 15:00.',answer:'15:00'},
  {title:'Iskolai fesztivál · frissítés',source:'Szervezők · október 10.',line:'A pénteki nyitás új időpontja: 16:00.',answer:'16:00'},
  {title:'Iskolai fesztivál · előkészületek',source:'Diákszakkör · október 11.',line:'A díszletet pénteken 14:30-kor visszük a színpadhoz.'}
 ],
 sources:[
  {title:'Eredeti plakát',source:'Fesztiválszervezők · május 5.',lines:['A szabadtéri előadás kezdése 17:00.','A kapukat 16:00-kor nyitjuk.']},
  {title:'Helyszínváltozás',source:'Fesztiválszervezők · május 9.',lines:['Az eső miatt az előadás a tornateremben lesz.','Az előadás új kezdési időpontja 18:00.','A belépés ingyenes.']},
  {title:'Osztálycsoport',source:'Továbbküldött üzenet · május 10.',lines:['Szerintem vendégparkoló is lesz az udvaron.','A plakáton 17:00-t láttam.']}
 ]
};
