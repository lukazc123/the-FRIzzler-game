import { detectInteractions } from "./CollisionSystem.ts";
import { Entity } from "../Entity.ts";
import type { Scene } from "../Scene.ts";

const interactButton = document.getElementById("interact") as HTMLButtonElement;
const dialogueBox = document.getElementById("dialogue") as HTMLDivElement;
const dialogueName = document.getElementById("dialogue-name") as HTMLDivElement;
const dialogueText = document.getElementById("dialogue-text") as HTMLDivElement;

let interacting = false;

function showLine(speaker: string, text: string) {
    dialogueName.textContent = speaker;
    dialogueText.textContent = text;
    dialogueBox.hidden = false;
}

function closeDialogue() {
    dialogueBox.hidden = true;
}


let target: Entity | null = null;

function interact() {
    if(!target){
        return;
    }
    showLine("James Janša 007", "Spoštovani državljani, kaj je glavno mesto Turkmenistana?");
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
        interactButton.hidden = false;
    } else {
        interactButton.hidden = true;
        closeDialogue();
        interacting = false;
    }
}