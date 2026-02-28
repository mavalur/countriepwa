export interface Country {
    name: {
        common: string;
        official: string;
    };
    capital: string[];
    continents: string[];
    flags: {
        png: string;
        svg: string;
        alt: string;
    };
    cca2: string;
    population: number;
}
