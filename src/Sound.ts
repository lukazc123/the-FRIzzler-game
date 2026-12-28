const cache = new Map<string, HTMLAudioElement>();

const files = import.meta.glob("/data/sounds/*", {
    query: "?url",
    import: "default",
    eager: true,
}) as Record<string, string>;

for (const path in files) {
    const name = path.split("/").pop()!;
    const a = new Audio(files[path]);
    a.preload = "auto";
    cache.set(name, a);
}

export function playSound(file: string, volume = 1) {
    const a = cache.get(file);
    if (!a) {
        console.warn("Zvok ne obstaja: " + file);
        return;
    }
    a.volume = volume;
    a.currentTime = 0;
    a.play();
}