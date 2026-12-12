export interface HeroSlide {
    src: string;
    alt: string;
}

/**
 * Campus photographs displayed in the "Ask the Campus Assistant" slideshow panel.
 * Add new entries under public/assets/ here to include them in the rotation.
 */
export const HERO_SLIDES: HeroSlide[] = [
    {
        src: '/assets/rmk_photo_3.png',
        alt: 'Students studying in the R.M.K. Engineering College Central Library',
    },
    {
        src: '/assets/rmk_photo_2.png',
        alt: 'Students working in the R.M.K. Engineering College Computer Science Lab',
    },
    {
        src: '/assets/rmk_photo_1.png',
        alt: 'R.M.K. Engineering College Annual Day Ceremony in the auditorium',
    },
];
