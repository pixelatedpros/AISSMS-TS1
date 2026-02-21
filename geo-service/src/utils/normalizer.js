/**
 * Normalizes a value between a specified minimum and maximum, clamped between 0 and 1.
 * @param {number} value 
 * @param {number} min 
 * @param {number} max 
 * @returns {number}
 */
const normalize = (value, min = 0, max = 1) => {
    if (max === min) return 0;
    const normalized = (value - min) / (max - min);
    return Math.max(0, Math.min(1, normalized));
};

module.exports = { normalize };
