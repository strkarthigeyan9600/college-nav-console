import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export type TileTier = 'primary' | 'secondary' | 'utility';

export interface AnimatedTileProps {
    icon: React.ElementType;
    label: string;
    detail?: string;
    tier: TileTier;
    variant?: 'olive' | 'ribbon' | 'board' | 'quiet';
    idlePaused?: boolean;
    onClick: () => void;
}

export const AnimatedTile: React.FC<AnimatedTileProps> = ({
    icon: Icon,
    label,
    detail,
    tier,
    variant = 'board',
    idlePaused = false,
    onClick,
}) => {
    const prefersReducedMotion = useReducedMotion();
    const disableMotion = Boolean(prefersReducedMotion || idlePaused);
    const iconSize = tier === 'primary' ? 34 : tier === 'secondary' ? 28 : 22;

    return (
        <motion.button
            type="button"
            onClick={onClick}
            data-tier={tier}
            data-variant={variant}
            className={`kiosk-tile tier-${tier} variant-${variant}`}
            whileTap={disableMotion ? undefined : { scale: 0.985 }}
            transition={{ duration: 0.1 }}
        >
            <span className="kiosk-tile-icon" aria-hidden="true">
                <Icon size={iconSize} />
            </span>
            <span className="kiosk-tile-copy">
                <span className="kiosk-tile-label">{label}</span>
                {detail && <span className="kiosk-tile-detail">{detail}</span>}
            </span>
        </motion.button>
    );
};
