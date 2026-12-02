export interface Que {
    id: string;
    text: string;
    item: string;
    amount: number;
}

export const QUESTS: Que[] = [
    {
        id: "q1",
        text: "A mi lahk prneseš eno ribico?",
        item: "riba",
        amount: 1,
    },
    {
        id: "q2",
        text: "En kebab prosim",
        item: "kebab",
        amount: 1,
    },
    {
        id: "q3",
        text: "Prnes mi dva DARS snežna pluga",
        item: "plug",
        amount: 2,
    },
];