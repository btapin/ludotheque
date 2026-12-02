window.LUDO_TEST=true; // les tests n’utilisent jamais le vrai Firebase
(function(){
const t=new Date(),m=(d)=>{const x=new Date(t-d*864e5);return x.toISOString().slice(0,10)};
const P=(g,d,pl,w,sc,dur,mode)=>({gameId:g,date:m(d),players:pl,winners:w,scores:sc||{},duration:dur||40,mode:mode||'comp',createdAt:1});
const d={games:{
 g1:{name:'Azul',sheet:{mode:'categories',rows:['Murs','Lignes','Couleurs'],lowerWins:false},minPlayers:2,maxPlayers:4,duration:40,minAge:8,complexity:2,types:['Abstrait','Tuiles','Familial'],owners:['me']},
 g2:{name:'7 Wonders Duel',minPlayers:2,maxPlayers:2,duration:30,minAge:10,complexity:3,types:['Cartes','Stratégie'],owners:['me','f1']},
 g3:{name:'7 Wonders',minPlayers:3,maxPlayers:7,duration:30,minAge:10,complexity:3,types:['Cartes','Draft'],owners:['f2','f3']},
 g4:{name:'Ancient Knowledge',minPlayers:2,maxPlayers:4,duration:60,durPer:30,minAge:14,complexity:4,types:['Stratégie','Cartes'],owners:['me']},
 g5:{name:'6 qui prend !',minPlayers:2,maxPlayers:10,duration:45,minAge:10,complexity:1,types:['Ambiance','Cartes'],owners:['me','f1','f2','f3']},
 g7:{name:'Papayoo',sheet:{mode:'rounds',roundTotal:250,lowerWins:true,autoLast:true,endScore:0,roundLabel:'Manche',perPlayer:1},minPlayers:3,maxPlayers:8,duration:30,minAge:8,complexity:1,types:['Cartes'],owners:['me']},
 g8:{name:'7 Wonders',sheet:{mode:'categories',tie:'coin',cats:[{id:'mil',name:'Militaire',icon:'⚔️',color:'red'},{id:'coin',name:'Pièces',icon:'🪙',color:'yellow',div:3},{name:'Merveille',icon:'🏛️',color:'brown'},{name:'Civils',color:'blue'},{name:'Science',color:'green'},{name:'Commerce',color:'yellow'},{name:'Guildes',color:'purple'},{name:'Suprématie',icon:'👑',kind:'win'},{name:'Bonus',kind:'check',pts:5}]},minPlayers:3,maxPlayers:7,duration:30,owners:['me']},
 g9:{name:'Killer',sheet:{mode:'counter',start:0,elim:true,lastOne:true},minPlayers:2,maxPlayers:8,duration:20,owners:['me']},
 g6:{name:'Codenames',minPlayers:2,maxPlayers:8,duration:15,minAge:10,complexity:1,types:['Ambiance','Mots'],owners:['f4']}},
 friends:{f1:{name:'Emma',partner:'me',gender:'f'},f2:{name:'Clément',partner:'f3',gender:'m'},f3:{name:'Délina',partner:'f2'},f4:{name:'Sam'}},
 plays:{p1:P('g1',2,['me','f1','f2'],['f1'],{me:62,f1:84,f2:55}),p2:P('g1',9,['me','f1'],['f1'],{me:71,f1:80}),p3:P('g2',1,['me','f1'],['f1'],{me:58,f1:74},30),p4:P('g5',3,['me','f1','f4'],['me'],{me:12,f1:30,f4:41}),p5:P('g3',40,['me','f1','f2','f3'],['f2'],{},35),p6:P('g2',5,['me','f1'],['me'],{},30)},
 config:{profile:{name:'Benoît',partner:'f1'}}};
localStorage.setItem('ludo-data-v1',JSON.stringify(d));
})();
