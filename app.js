(()=>{'use strict';
const data=window.ACADEMY_DATA;
if(!data||!data.topics||!data.packs){document.body.insertAdjacentHTML('afterbegin','<p style="padding:20px;color:red">Course data could not load. Please refresh.</p>');return;}
const $=(id)=>document.getElementById(id);
const sentencesBank=[
["Ich wohne in einer kleinen Wohnung.","I live in a small apartment."],
["Heute habe ich viel zu tun.","I have a lot to do today."],
["Morgen fahre ich mit dem Zug.","Tomorrow I travel by train."],
["Am Wochenende treffe ich meine Freunde.","At the weekend I meet my friends."],
["Ich möchte besser Deutsch sprechen.","I want to speak German better."],
["Können Sie bitte langsam sprechen?","Could you please speak slowly?"],
["Wo finde ich den Bahnhof?","Where can I find the train station?"],
["Ich kaufe heute frisches Gemüse.","Today I buy fresh vegetables."],
["Meine Schwester arbeitet in Berlin.","My sister works in Berlin."],
["Wir gehen heute ins Kino.","We are going to the cinema today."],
["Wie viel kostet diese Jacke?","How much does this jacket cost?"],
["Ich habe gestern einen Film gesehen.","I watched a movie yesterday."],
["Der Kurs beginnt um neun Uhr.","The course begins at nine."],
["Ich muss meine Hausaufgaben machen.","I have to do my homework."],
["Ich bin gestern zu Hause geblieben.","I stayed home yesterday."],
["Die Kinder spielen im Garten.","The children play in the garden."],
["Ich gehe jetzt in die Küche.","I am going into the kitchen now."],
["Wir möchten einen Tisch reservieren.","We would like to reserve a table."],
["Kann ich mit Karte bezahlen?","Can I pay by card?"],
["Die Apotheke ist neben dem Bahnhof.","The pharmacy is next to the station."],
["Er gibt seiner Mutter ein Geschenk.","He gives his mother a present."],
["Ich warte auf den nächsten Bus.","I am waiting for the next bus."],
["Jeden Morgen stehe ich früh auf.","I get up early every morning."],
["Sie hat heute keine Zeit.","She does not have time today."],
["Ich rufe dich später an.","I will call you later."],
["Es ist heute kälter als gestern.","It is colder today than yesterday."],
["Ich lerne, weil ich die Prüfung bestehen möchte.","I study because I want to pass the exam."],
["Wenn ich Zeit habe, lese ich gern.","When I have time, I enjoy reading."],
["Das ist der Mann, den ich kenne.","That is the man whom I know."],
["Ich freue mich auf den Urlaub.","I am looking forward to the vacation."],
["Ich habe vergessen, die Tür zu schließen.","I forgot to close the door."],
["Könnten Sie mir bitte helfen?","Could you please help me?"],
["Ich würde gern länger bleiben.","I would like to stay longer."],
["Obwohl es regnet, gehe ich spazieren.","Although it is raining, I go for a walk."],
["Ich weiß, dass sie morgen kommt.","I know that she is coming tomorrow."],
["Er hat ein neues Fahrrad gekauft.","He bought a new bike."],
["Das Fahrrad wird morgen repariert.","The bicycle will be repaired tomorrow."],
["Die Wohnung ist größer als meine.","The apartment is bigger than mine."],
["Ich interessiere mich für Geschichte.","I am interested in history."],
["Das ist die Tasche meiner Freundin.","That is my friend's bag."],
["Wir werden nächste Woche anfangen.","We will start next week."]
];
let state={day:0,flags:{},ratings:{},quizzes:{}}; 
try{let s=JSON.parse(localStorage.getItem('germanAcademyV2')||'null');if(s&&typeof s==='object')state={...state,...s};}catch(_){}
if(!Number.isInteger(state.day)||state.day<0||state.day>=data.topics.length)state.day=0;
function save(){try{localStorage.setItem('germanAcademyV2',JSON.stringify(state));}catch(_){}}
function esc(v){return String(v).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));}
function speak(text,lang='de-DE'){if(!('speechSynthesis'in window)){alert('Your browser does not support speech playback.');return;}window.speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang=lang;u.rate=.83;window.speechSynthesis.speak(u);}
function lesson(){return data.topics[state.day];}
function pack(){return data.packs[state.day];}
function key(i){return state.day+':'+i;}
function flags(){return state.flags[state.day]||{};}
function setFlag(k,v=true){state.flags[state.day]={...flags(),[k]:v};save();renderDashboard();}
function known(i){return Boolean(state.ratings[key(i)]);}
function wordType(word){if(word.startsWith('der '))return 'Masculine noun · der';if(word.startsWith('die '))return 'Feminine noun · die';if(word.startsWith('das '))return 'Neuter noun · das';if(word.startsWith('sich '))return 'Reflexive verb';if(/^(auf|an|ab|ein|aus|mit|vor|zurück|herunter|hoch)/.test(word)&&word.indexOf(' ')<0)return 'Possibly separable verb — check example';return 'Vocabulary';}
function note(word){if(word.startsWith('der '))return 'Masculine noun. Learn it together with der; accusative article becomes den and dative becomes dem.';if(word.startsWith('die '))return 'Feminine noun. Learn it with die; dative singular article becomes der.';if(word.startsWith('das '))return 'Neuter noun. Learn it with das; dative article becomes dem.';if(word.startsWith('sich '))return 'Reflexive expression: pronoun changes with subject and grammatical case.';if(['ankommen','aufstehen','aufwachen','einkaufen','anrufen','abfahren','einsteigen','aussteigen','mitbringen','mitnehmen','abholen','einschalten','ausschalten','zurückkommen','aufräumen','ausfüllen','vorstellen'].includes(word))return 'Separable verb (in its separable sense): in a main clause the prefix often moves to the end; angekommen is the participle of ankommen.';return 'Use this vocabulary in the sample sentences. For verbs, practise conjugation with ich / du / er.';}
function examples(){let s=lesson().examples.map(e=>e.slice());for(let j=0;s.length<20;j++){let it=sentencesBank[(state.day*7+j)%sentencesBank.length];if(!s.some(x=>x[0]===it[0]))s.push(it);}return s.slice(0,20);}
function setPage(page){document.querySelectorAll('.view').forEach(x=>x.classList.toggle('active',x.id===page));document.querySelectorAll('[data-page]').forEach(x=>x.classList.toggle('active',x.dataset.page===page));window.scrollTo({top:0,behavior:'instant'});if(page==='review')renderDue();}
document.querySelectorAll('[data-page]').forEach(b=>b.onclick=()=>setPage(b.dataset.page));document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>setPage(b.dataset.go));
let listFilter='all';
function renderDashboard(){
const l=lesson();$('todayChip').textContent=l.level+' · Lesson '+(state.day+1)+' of '+data.topics.length+' · '+l.title;
let f=flags();let learned=pack().filter((w,i)=>known(i)).length;
const completed=(f.grammar?1:0)+(learned===30?1:0)+(f.sentences?1:0)+(f.quiz?1:0);
$('lessonProgress').style.width=(completed*25)+'%';$('lessonProgressText').textContent=completed+' of 4 lesson goals completed; '+learned+'/30 flashcards studied';
$('checks').innerHTML=[['grammar','Grammar'],['words','30 words'],['sentences','20 sentences'],['quiz','Quiz']].map(([k,n])=>'<span class="pill">'+((k==='words'?learned===30:f[k])?'✅':'○')+' '+n+'</span>').join('');
let totalKnown=Object.keys(state.ratings).length;
let done=Object.values(state.flags).filter(v=>v.grammar&&v.sentences&&v.quiz).length;
$('courseStats').innerHTML='<b>'+done+'</b>/30 lessons with grammar, sentences and quiz completed<br><b>'+totalKnown+'</b> vocabulary items rated across lessons';
const options=data.topics.map((t,i)=>'<option value="'+i+'">'+(i+1)+'. '+t.level+' — '+esc(t.title)+'</option>').join('');
$('daySelect').innerHTML=options;$('daySelect').value=String(state.day);
$('lessonList').innerHTML=data.topics.map((t,i)=>({t,i})).filter(({t})=>listFilter==='all'||t.level===listFilter).map(({t,i})=>'<button class="lesson-item '+(i===state.day?'current':'')+'" data-lesson="'+i+'"><b>'+(i+1)+'. '+esc(t.title)+'</b><span>'+esc(t.level)+' · 30 words · 20 sentences</span></button>').join('');
document.querySelectorAll('[data-lesson]').forEach(b=>b.onclick=()=>changeDay(+b.dataset.lesson));
}
function changeDay(d){state.day=d;cardIndex=0;quizIndex=0;save();renderAll();setPage('dashboard');}
$('daySelect').onchange=e=>changeDay(+e.target.value);
[['filterAll','all'],['filterA1','A1'],['filterA2','A2']].forEach(([id,s])=>$(id).onclick=()=>{listFilter=s;renderDashboard();});
function renderGrammar(){
let l=lesson();$('grammarChip').textContent=l.level+' · Lesson '+(state.day+1);$('grammarTitle').textContent=l.title;$('grammarOverview').textContent=l.overview;$('grammarWhy').textContent=l.why;
$('grammarExamples').innerHTML=l.examples.map((s,i)=>'<div class="example"><div class="german">'+esc(s[0])+'</div><div class="muted">'+esc(s[1])+'</div><button class="secondary" data-gramvoice="'+i+'">🔊 German</button></div>').join('');
document.querySelectorAll('[data-gramvoice]').forEach(b=>b.onclick=()=>speak(l.examples[+b.dataset.gramvoice][0]));
$('grammarDrills').innerHTML=l.examples.map((ex,i)=>'<div class="example"><label for="drill'+i+'"><b>Translate:</b> '+esc(ex[1])+'</label><div class="actions"><input id="drill'+i+'" class="response" placeholder="Write in German" aria-label="German translation '+(i+1)+'"><button class="secondary" data-drill="'+i+'">Check</button></div><p id="drillFeedback'+i+'" class="muted small"></p></div>').join('');
document.querySelectorAll('[data-drill]').forEach(b=>b.onclick=()=>{
const i=+b.dataset.drill,ans=l.examples[i][0],typed=$('drill'+i).value.trim();
if(!typed){$('drillFeedback'+i).textContent='Pehle apna answer likho.';return;}
const n=v=>v.toLocaleLowerCase('de').replace(/[.!?,]/g,'').trim().replace(/\s+/g,' ');
const match=n(typed)===n(ans);
$('drillFeedback'+i).textContent=match?'✅ Correct!':'Suggested answer: '+ans+' — Dekho article, verb order aur case kahan change hua. Other correct translations may exist.';
const k='drill:'+state.day+':'+i;state.quizzes[k]=match;save();const hits=l.examples.filter((e,j)=>state.quizzes['drill:'+state.day+':'+j]===true).length;$('grammarDrillSummary').textContent=hits+' / '+l.examples.length+' example drills correct.';
});
$('grammarDrillSummary').textContent=l.examples.filter((e,j)=>state.quizzes['drill:'+state.day+':'+j]===true).length+' / '+l.examples.length+' example drills correct.';
$('grammarDone').textContent=flags().grammar?'✓ Grammar completed':'✓ Mark grammar complete';
}
$('grammarDone').onclick=()=>{setFlag('grammar');renderGrammar();};
let cardIndex=0;
function renderCard(){
const w=pack()[cardIndex],word=w[0],answer=$('cardAnswer');$('cardCounter').textContent='Lesson '+(state.day+1)+' · Card '+(cardIndex+1)+' / 30';$('wordFront').textContent=word;$('wordType').textContent=wordType(word);
$('wordMeaning').textContent=w[1];const extra=state.day===0?window.ACADEMY_ENRICH?.items?.[cardIndex]:null;$('wordNote').textContent=extra?'💡 '+extra.note+(extra.form?' | Form / plural: '+extra.form:'')+(extra.synonym?' | Related word: '+extra.synonym:''):'💡 '+note(word);$('wordExample').textContent=extra?extra.example+' — '+extra.translation:'Try: say a German sentence with this word. Then listen to the word.';
answer.hidden=true;$('wordProgress').textContent=pack().filter((x,i)=>known(i)).length+' / 30 words reviewed in this lesson';
$('wordList').innerHTML=pack().map((v,i)=>({v,i})).filter(({v})=>v.join(' ').toLowerCase().includes($('searchWords').value.toLowerCase())).map(({v,i})=>'<div class="wordrow"><span>'+(known(i)?'✅ ':'')+'<b>'+esc(v[0])+'</b> · '+esc(v[1])+'</span><button class="ghost" data-word="'+i+'">Study</button></div>').join('');
document.querySelectorAll('[data-word]').forEach(b=>b.onclick=()=>{cardIndex=+b.dataset.word;renderCard();window.scrollTo({top:0,behavior:'instant'});});
}
$('searchWords').oninput=()=>renderCard();
$('playWord').onclick=()=>speak(pack()[cardIndex][0]);
$('playExample').onclick=()=>{const e=state.day===0?window.ACADEMY_ENRICH?.items?.[cardIndex]:null;speak(e?.example||pack()[cardIndex][0]);};
$('playEnglish').onclick=()=>speak(pack()[cardIndex][1],'en-US');
$('flipCard').onclick=()=>{$('cardAnswer').hidden=!$('cardAnswer').hidden;};
$('nextCard').onclick=()=>{cardIndex=(cardIndex+1)%30;renderCard();};
$('prevCard').onclick=()=>{cardIndex=(cardIndex+29)%30;renderCard();};
function rate(k,grade){const prev=state.ratings[k]||{interval:0};let interval=grade==='again'?0:grade==='hard'?1:grade==='good'?Math.max(2,Math.ceil((prev.interval||0)*1.8)):Math.max(4,Math.ceil((prev.interval||0)*2.6));let due=Date.now()+(grade==='again'?5*60*1000:interval*86400000);state.ratings[k]={grade,interval,due,at:Date.now()};save();}
document.querySelectorAll('[data-grade]').forEach(b=>b.onclick=()=>{rate(key(cardIndex),b.dataset.grade);cardIndex=(cardIndex+1)%30;renderDashboard();renderCard();});
function renderSentences(){
$('sentenceList').innerHTML=examples().map((x,i)=>'<div class="example"><div class="german">'+(i+1)+'. '+esc(x[0])+'</div><div class="actions"><button class="secondary" data-speak-sent="'+i+'">🔊 Listen</button><button class="ghost" data-reveal-sent="'+i+'">Reveal English</button></div><p class="muted hidden" id="translation'+i+'">'+esc(x[1])+'</p></div>').join('');
document.querySelectorAll('[data-speak-sent]').forEach(b=>b.onclick=()=>speak(examples()[+b.dataset.speakSent][0]));
document.querySelectorAll('[data-reveal-sent]').forEach(b=>b.onclick=()=>$('translation'+b.dataset.revealSent).classList.toggle('hidden'));
$('sentencesDone').textContent=flags().sentences?'✓ Practice completed':'✓ Mark sentence practice complete';
}
$('sentencesDone').onclick=()=>{setFlag('sentences');renderSentences();};
let quizIndex=0;
function questions(){let p=pack();return p.slice(0,10).map((v,i)=>({q:'Translate into German: '+v[1],a:v[0]}));}
function norm(s){return s.toLocaleLowerCase('de').trim().replace(/[.!?,;:]/g,'').replace(/\s+/g,' ');}
function renderQuiz(){
const q=questions()[quizIndex];$('quizCount').textContent='Question '+(quizIndex+1)+' / 10';$('quizQuestion').textContent=q.q;$('quizAnswer').value='';$('quizFeedback').textContent='';$('quizProgress').style.width=(quizIndex*10)+'%';}
$('checkAnswer').onclick=()=>{const q=questions()[quizIndex],typed=$('quizAnswer').value.trim();if(!typed){$('quizFeedback').textContent='Type an answer first.';return;}const correct=norm(typed)===norm(q.a);$('quizFeedback').textContent=correct?'✅ Correct!':'Suggested answer: '+q.a+' · Other valid forms may exist.';const s=state.quizzes[state.day]||{};s[quizIndex]=correct;state.quizzes[state.day]=s;save();};
$('nextQuestion').onclick=()=>{if(quizIndex===9){setFlag('quiz');$('quizFeedback').textContent='🎉 Quiz completed! You can revisit any lesson.';$('quizProgress').style.width='100%';return;}quizIndex++;renderQuiz();};
$('quizAnswer').addEventListener('keydown',e=>{if(e.key==='Enter')$('checkAnswer').click();});
let dueList=[],dueIndex=0,dueReveal=false;
function renderDue(){dueList=Object.entries(state.ratings).filter(([k,v])=>v.due<=Date.now()).sort((a,b)=>a[1].due-b[1].due).map(([k])=>k);dueIndex=0;drawDue();}
function drawDue(){
$('dueCount').textContent=dueList.length+' words are due now.';
if(dueList.length===0){$('reviewArea').innerHTML='<p class="note">No rated flashcards are due yet. Study today’s 30 words and mark Again / Hard / Good / Easy to build your revision queue.</p>';return;}
const k=dueList[dueIndex],parts=k.split(':').map(Number),w=data.packs[parts[0]][parts[1]];
$('reviewArea').innerHTML='<div class="flash"><span class="label">Review '+(dueIndex+1)+' / '+dueList.length+'</span><h2>'+esc(w[0])+'</h2><p id="dueTranslation" class="'+(dueReveal?'':'hidden')+'">'+esc(w[1])+'</p><div class="actions"><button class="secondary" id="dueSound">🔊 Listen</button><button class="primary" id="dueReveal">Reveal</button></div><div class="actions"><button class="secondary" data-duegrade="again">Again</button><button class="secondary" data-duegrade="hard">Hard</button><button class="secondary" data-duegrade="good">Good</button><button class="secondary" data-duegrade="easy">Easy</button></div></div>';
$('dueSound').onclick=()=>speak(w[0]);$('dueReveal').onclick=()=>{$('dueTranslation').classList.remove('hidden');dueReveal=true;};
document.querySelectorAll('[data-duegrade]').forEach(b=>b.onclick=()=>{rate(k,b.dataset.duegrade);dueReveal=false;renderDue();});
}
$('showDue').onclick=renderDue;
$('exportBtn').onclick=()=>{const blob=new Blob([JSON.stringify({app:'GermanAcademy',version:2,state},null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='german-academy-progress.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);};
$('importInput').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{let d=JSON.parse(await f.text());if(d.app!=='GermanAcademy'||d.version!==2||!d.state)throw Error('Wrong file type');if(!confirm('Replace current local progress with this backup?'))return;state=d.state;save();if(!Number.isInteger(state.day)||state.day<0||state.day>29)state.day=0;renderAll();alert('Progress restored.');}catch(e){alert('Could not import: '+e.message);}};
function renderAll(){renderDashboard();renderGrammar();renderCard();renderSentences();renderQuiz();}
renderAll();
})();