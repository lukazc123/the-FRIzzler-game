export class Inventory {
    items: Map<string, number>
    constructor(items: Map<string, number> = new Map()){
        this.items = items;
    }
}

export const epstein_files: string[] = [];