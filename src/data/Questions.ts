export interface Question {
    id: string;
    text: string;
    answers: string[];   // vsa besedila
    correct: number;     // indeks pravilnega odgovora v answers (0 do 3)
}

export const QUESTIONS: Question[] = [
    {
        id: "q1",
        text: "Spoštovani državljani, kaj je glavno mesto Turkmenistana?",
        answers: ["Taškent", "Ašgabat", "Biškek", "Dušanbe"],
        correct: 1,
    },
    {
        id: "q2",
        text: "Katera reka teče skozi Ljubljano?",
        answers: ["Sava", "Ljubljanica", "Drava", "Soča"],
        correct: 1,
    },
    {
        id: "q3",
        text: "Kateri planet je najbližje Soncu?",
        answers: ["Venera", "Zemlja", "Merkur", "Mars"],
        correct: 2,
    },
];