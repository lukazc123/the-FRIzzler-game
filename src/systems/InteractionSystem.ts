import { detectInteractions } from "./CollisionSystem.ts";
import { Entity } from "../Entity.ts";
import type { Scene } from "../Scene.ts";
import { Npc } from "../components/Npc.ts";
import { QUESTIONS } from "../data/Questions.ts";
import type { Question } from "../data/Questions.ts";

const interactButton = document.getElementById("interact") as HTMLButtonElement;
const dialogueBox = document.getElementById("dialogue") as HTMLDivElement;
const dialogueName = document.getElementById("dialogue-name") as HTMLDivElement;
const dialogueText = document.getElementById("dialogue-text") as HTMLDivElement;
const dialogueAnswers = document.getElementById("dialogue-answers") as HTMLDivElement;

let interacting = false;

function showLine(speaker: string, text: string) {
    dialogueName.textContent = speaker;
    dialogueText.textContent = text;
    dialogueBox.hidden = false;
}

function closeDialogue() {
    dialogueBox.hidden = true;
    dialogueAnswers.innerHTML = "";
    answerButtons = [];
    npc = null;
}


let target: Entity | null = null;

// stanje kviza
let npc: Npc | null = null;        // NPC, s katerim se pogovarjamo
let questions: Question[] = [];
let questionIndex = 0;
let score = 0;
let answered = false;              // ali je na trenutno vprašanje že odgovorjeno
let answerButtons: HTMLButtonElement[] = [];

function addButton(label: string, onClick: () => void): HTMLButtonElement {
    const b = document.createElement("button");
    b.textContent = label;
    b.addEventListener("click", () => {
        onClick();
        b.blur(); // da presledek ne sproži gumba še enkrat
    });
    dialogueAnswers.appendChild(b);
    return b;
}

function startQuiz(n: Npc) {
    npc = n;
    questions = n.questionIds
        .map(id => QUESTIONS.find(q => q.id === id))
        .filter((q): q is Question => q !== undefined);
    questionIndex = 0;
    score = 0;
    answered = false;
    dialogueAnswers.innerHTML = "";
    answerButtons = [];

    if (n.solved) {
        showLine(n.name, "Že si me premagal. Bravo!");
    } else if (questions.length === 0) {
        showLine(n.name, "Nimam vprašanj zate.");
    } else {
        showQuestion();
    }
}

function showQuestion() {
    const q = questions[questionIndex];
    if (!q || !npc) { return; }
    answered = false;
    showLine(npc.name, `(${questionIndex + 1}/${questions.length}) ${q.text}`);
    dialogueAnswers.innerHTML = "";
    answerButtons = [];

    // premešamo vrstni red, da pravilni ni vedno na istem mestu
    const order = q.answers.map((_, i) => i).sort(() => Math.random() - 0.5);
    for (const i of order) {
        const b = addButton(q.answers[i]!, () => answer(i, q));
        b.dataset.index = String(i);   // izvirni indeks odgovora
        answerButtons.push(b);
    }
}

function answer(chosen: number, q: Question) {
    if (answered) { return; }
    answered = true;
    if (chosen === q.correct) { score++; }

    for (const b of answerButtons) {
        b.disabled = true;
        const idx = Number(b.dataset.index);
        if (idx === q.correct) { b.style.background = "#4caf50"; }
        else if (idx === chosen) { b.style.background = "#e53935"; }
    }
    const last = questionIndex + 1 >= questions.length;
    addButton(last ? "Konec (E)" : "Naprej (E)", next);
}

function next() {
    if (!answered) { return; }
    questionIndex++;
    if (questionIndex < questions.length) {
        showQuestion();
    } else {
        finish();
    }
}

function finish() {
    if (!npc) { return; }
    dialogueAnswers.innerHTML = "";
    answerButtons = [];
    answered = false;
    if (score === questions.length) {
        npc.solved = true;
        showLine(npc.name, `Odlično! ${score}/${questions.length}`);
    } else {
        showLine(npc.name, `Rezultat: ${score}/${questions.length}. Poskusi znova (E za zapiranje).`);
    }
}

function interact() {
    if(!target){
        return;
    }
    const n = target.getComponent(Npc);
    if(!n){
        return;   // interakcijski krog brez NPC-ja 
    }
    interacting = true;
    startQuiz(n);
}

//cekiranje ce prtisnes tipko
window.addEventListener('keydown', (e) => {
    //ce tiscis tipko se se zmer sam enkat izvede
    if(e.repeat){
        return;
    }
    // ce je tipka bla E pol klices interact()
    if(e.code === "KeyE"){
        //ce se nisi v pogovoru pol odpres pogovor
        if(!interacting){
            interact();
            interacting = true;
        }
        //ce si v pogovoru ga zapres
        else{
            closeDialogue();
            interacting = false;
        }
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