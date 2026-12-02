import type { Component } from "../Component.ts";

export class Npc implements Component {
    tag: string;            // unikaten ključ, po njem ločimo NPC-je
    name: string;           // ime v pogovornem oknu

    constructor(tag: string, name: string) {
        this.tag = tag;
        this.name = name;
    }
}

export class Quest implements Component{
    questId: string | null = null;
    count: number | null = null;   
    completed = false;

    constructor(questId: string | null = null, count: number | null = null) {
        this.questId = questId;
        this.count = count;
    }
}

export class Quiz implements Component{
    questionIds: string[];  // katera vprašanja zastavi
    solved = false;         // ali je igralec že opravil kviz

    constructor(questionIds: string[]){
        this.questionIds = questionIds;
    }
}