import museumSearchData from '../data/museumSearchData';

// Normaliser le texte pour faciliter les recherches
function normalizeText(text) {
    return text
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .trim();
}

// Moteur de recherche principal
export function searchMuseum(query, filters = {}) {

    const normalizedQuery = normalizeText(query);

    // Si aucune recherche ni aucun filtre, retourner un tableau vide
    if (
        !normalizedQuery &&
        !filters.category &&
        !filters.era
    ) {
        return [];
    }

    return museumSearchData
        .map((item) => {

            const searchableContent = normalizeText([
                item.title,
                item.category,
                item.year,
                item.era,
                item.description,
                ...(item.keywords || [])
            ].join(' '));

            let score = 0;

            if (normalizedQuery) {

                const title = normalizeText(item.title);
                const category = normalizeText(item.category);
                const keywords = normalizeText(
                    (item.keywords || []).join(' ')
                );

                if (title === normalizedQuery) {
                    score += 100;
                } else if (title.startsWith(normalizedQuery)) {
                    score += 70;
                } else if (title.includes(normalizedQuery)) {
                    score += 50;
                }

                if (category.includes(normalizedQuery)) {
                    score += 30;
                }

                if (keywords.includes(normalizedQuery)) {
                    score += 25;
                }

                if (searchableContent.includes(normalizedQuery)) {
                    score += 10;
                }

                // Écarter les éléments qui ne correspondent pas
                if (score === 0) {
                    return null;
                }
            }

            // Filtrer par catégorie
            if (
                filters.category &&
                item.category !== filters.category
            ) {
                return null;
            }

            // Filtrer par époque
            if (
                filters.era &&
                item.era !== filters.era
            ) {
                return null;
            }

            return {
                ...item,
                score
            };
        })
        .filter(Boolean)
        .sort((a, b) => b.score - a.score);
}