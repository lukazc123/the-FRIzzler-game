import { detectInteractions } from "./CollisionSystem.ts";
import { Entity } from "../Entity.ts";
import type { Scene } from "../Scene.ts";
import { Npc, Quiz, Quest } from "../components/Npc.ts";
import { QUESTIONS } from "../data/Questions.ts";
import type { Question } from "../data/Questions.ts";
import { QUESTS } from "../data/Quests.ts";
import type { Que } from "../data/Quests.ts";
import { epstein_files, Inventory } from "../components/Inventory.ts";
import { showDialog, hideDialog, isTextDone, skipText, hasChoices, getSelected, moveSelection, setChoiceColors } from "../DialogueGui.ts";
import { playLevelUp } from "./LevelUpSystem.ts";
import { playSound } from "../Sound.ts";

const interactButton = document.getElementById("interact") as HTMLButtonElement;

export let interacting = false;
let finished = false;

function showLine(speaker: string, text: string) {
    showDialog(speaker, text);
}

function closeDialogue() {
    hideDialog();
    npc = null;
}


let target: Entity | null = null;
let p: Entity;

// stanje kviza
let npc: Npc | null = null;        // NPC, s katerim se pogovarjamo
let questions: Question[] = [];
let questionIndex = 0;
let score = 0;
let answered = false;              // ali je na trenutno vprašanje že odgovorjeno
let choiceOrder: number[] = [];

let quest: Que[] = [];


function startQuiz(n: Npc, quiz: Quiz) {
    npc = n;
    questions = quiz.questionIds
        .map(id => QUESTIONS.find(q => q.id === id))
        .filter((q): q is Question => q !== undefined);
    questionIndex = 0;
    score = 0;
    answered = false;
    

    if (quiz.solved) {
        showLine(n.name, "Že si me premagal. Bravo!");
        finished = true;
    } else if (questions.length === 0) {
        showLine(n.name, "Nimam vprašanj zate.");
        finished = true;
    } else {
        showQuestion();
    }
}

function showQuestion() {
    const q = questions[questionIndex];
    if (!q || !npc) { return; }
    answered = false;

    // premešamo vrstni red, da pravilni ni vedno na istem mestu
    const order = q.answers.map((_, i) => i);
    for (let i = order.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [order[i], order[j]] = [order[j]!, order[i]!];
    }
    choiceOrder = order;

    showDialog(npc.name, `(${questionIndex + 1}/${questions.length}) ${q.text}`, order.map(i => q.answers[i]!));
}

function answer(chosen: number, q: Question) {
    if (answered) { return; }
    answered = true;
    if (chosen === q.correct) { score++; playSound("correct.mp3"); }
    else { playSound("wrong.mp3"); }

    setChoiceColors(choiceOrder.map(i =>
        i === q.correct ? "#2e9e44" : i === chosen ? "#d32f2f" : null));
}

function confirmChoice() {
    const q = questions[questionIndex];
    if (!q) { return; }
    answer(choiceOrder[getSelected()]!, q);
}

function next() {
    if (!answered) { return; }
    questionIndex++;
    if (questionIndex < questions.length) {
        showQuestion();
    } else {
        finishQuiz();
    }
}

function finishQuiz() {
    if(!target){
        return;
    }
    const quiz = target.getComponent(Quiz)!;
    if (!npc) { return; }
    
    answered = false;
    if (score === questions.length) {
        quiz.solved = true;
        playSound("success.mp3")
        playLevelUp();
        showLine(npc.name, `Odlično! ${score}/${questions.length}`);
        epstein_files.push(npc.name);

    } else {
        showLine(npc.name, `Rezultat: ${score}/${questions.length}. Poskusi znova (E za zapiranje).`);
    }
    finished = true;
}

function interact() {
    if(!target){
        return;
    }
    const n = target.getComponent(Npc);
    const quiz = target.getComponent(Quiz);
    const quest = target.getComponent(Quest);
    if(n && quiz){
        startQuiz(n, quiz);
    }
    else if(n && quest){
        npc = n;
        finished = true;
        if(quest.completed){
            showLine(npc.name, 'Hvala za tvojo pomoč');
            return;
        }
        startQuest(npc, quest);
        readQuest(npc, quest);
        itemCheck(npc, p, quest);
    }
    else{
        return;
    }
}

function startQuest(npc: Npc, quest: Quest){
    if(quest.questId !== null){
        return;
    }
    const assign = QUESTS[Math.floor(Math.random() * QUESTS.length)];
    quest.questId = assign.id;

}

function readQuest(npc: Npc, quest: Quest){
    const q = QUESTS.find(x => x.id === quest.questId)!;
    showLine(npc.name, q.text);
}

function itemCheck(npc: Npc, player: Entity, quest: Quest){
    const pi = player.getComponent(Inventory)!;
    const inv = pi.items;
    const q = QUESTS.find(x => x.id === quest.questId)!;
    const count = inv.get(q.item);
    if(!count){ return; }
    if(count >= q.amount){
        inv.delete(q.item);
        inv.set(q.item, count - q.amount);
        finishQuest(npc, quest);
    }
}

function finishQuest(npc: Npc, quest: Quest){
    quest.completed = true;
    showLine(npc.name, 'Hvala za tvojo pomoč');
    epstein_files.push(npc.name);
    playSound("success.mp3")
    playLevelUp();
}

//cekiranje ce prtisnes tipko
window.addEventListener('keydown', (e) => {
    if (e.repeat) { return; }

    if (e.code === "KeyE") {
        if (!interacting) {
            interact();
            interacting = true;
        } else if (!isTextDone()) {
            skipText();                       // E med pisanjem pokaže vse besedilo
        } else if (hasChoices() && !answered) {
            confirmChoice();                  // potrdi izbrani odgovor
        } else if (finished) {
            closeDialogue();
            interacting = false;
            finished = false;
        } else {
            next();
        }
    }

    // izbira odgovora z gor/dol
    if (interacting && hasChoices() && !answered) {
        if (e.code === "ArrowUp" || e.code === "KeyW") { moveSelection(-1); }
        if (e.code === "ArrowDown" || e.code === "KeyS") { moveSelection(1); }
    }
});

// resolva prtisk tipke
interactButton.addEventListener('click', () => {
    interact();
    // blur() je da ce prtisnes SPACE po interactu da se ne klice se enkat
    interactButton.blur();
});

export function handleInteraction(player: Entity, scene: Scene) {
    //poisce najblizji interaction bubble pa ga shran v target
    target = detectInteractions(player, scene);
    p = player;
    //ce je kir npc v okolici se gumb pokaze ce ne se skrije
    if(target){
    // če se je igralec preselil k drugemu NPC-ju, zapremo star pogovor
    if(interacting && target.getComponent(Npc) !== npc){
        closeDialogue();
        interacting = false;
    }
    // gumb skrijemo med pogovorom, da ne prekriva okna
    interactButton.hidden = interacting;
    } else {
        interactButton.hidden = true;
        closeDialogue();
        interacting = false;
    }
}