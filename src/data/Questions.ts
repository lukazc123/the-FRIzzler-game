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
    {
        id: "q4",
        text: "Kateri je največji planet v osončju?",
        answers: ["Saturn", "Jupiter", "Neptun", "Uran"],
        correct: 1,
    },
    {
        id: "q5",
        text: "Kateri je najvišji vrh Slovenije?",
        answers: ["Triglav", "Skuta", "Stol", "Krn"],
        correct: 0,
    },
    {
        id: "q6",
        text: "Kateri kemijski simbol označuje zlato?",
        answers: ["Ag", "Au", "Go", "Fe"],
        correct: 1,
    },
    {
        id: "q7",
        text: "Koliko držav članic ima Evropska unija?",
        answers: ["25", "26", "27", "28"],
        correct: 2,
    },
    {
        id: "q8",
        text: "Kdo je napisal Krst pri Savici?",
        answers: ["Ivan Cankar", "France Prešeren", "Simon Gregorčič", "Oton Župančič"],
        correct: 1,
    },
    {
        id: "q9",
        text: "Kateri je največji ocean na Zemlji?",
        answers: ["Atlantski", "Indijski", "Tihi", "Arktični"],
        correct: 2,
    },
    {
        id: "q10",
        text: "Katerega leta je Slovenija postala samostojna država?",
        answers: ["1989", "1995", "1991", "2004"],
        correct: 2,
    },
    {
        id: "q11",
        text: "Koliko je 7 × 8?",
        answers: ["48", "54", "64", "56"],
        correct: 3,
    },
    {
        id: "q12",
        text: "Koliko je dvojiško število 1010 v desetiškem sistemu?",
        answers: ["8", "12", "10", "5"],
        correct: 2,
    },
    {
        id: "q13",
        text: "Kaj pomeni kratica GPU?",
        answers: ["Graphics Processing Unit", "General Processing Unit", "Game Power Unit", "Graphical Program Utility"],
        correct: 0,
    },
];


export function pickRandomQuestionIds(n: number, exclude: string[] = []): string[] {
    const pool = QUESTIONS.map(q => q.id).filter(id => exclude.indexOf(id) === -1);
    for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pool[i], pool[j]] = [pool[j]!, pool[i]!];
    }
    return pool.slice(0, n);
}