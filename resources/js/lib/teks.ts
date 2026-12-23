export const inisial = (nama: string) =>
    nama
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((k) => k[0].toUpperCase())
        .join('');