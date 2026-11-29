function hexWithOpacity(hex: string, opacity: number): string
{
    let cleanHex = hex.replace(/^#/, '');

    if (cleanHex.length === 3) { cleanHex = cleanHex.split('').map((char) => char + char).join(''); }
    if (!/^[0-9A-Fa-f]{6}$/.test(cleanHex)) { throw new Error(`Invalid hex color format: "${hex}"`); }

    const clampedOpacity = Math.max(0, Math.min(1, opacity));
    const alphaHex = Math.round(clampedOpacity * 255).toString(16).padStart(2, '0');

    return `#${cleanHex}${alphaHex}`;
}

export default hexWithOpacity;