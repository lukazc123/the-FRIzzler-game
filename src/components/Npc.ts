import type { Component } from "../Component.ts";

export class Npc implements Component {
    tag: string;            // unikaten ključ, po njem ločimo NPC-je
    name: string;           // ime v pogovornem oknu
    questionIds: string[];  // katera vprašanja zastavi
    solved = false;         // ali je igralec že opravil kviz

    constructor(tag: string, name: string, questionIds: string[]) {
        this.tag = tag;
        this.name = name;
        this.questionIds = questionIds;
    }
}