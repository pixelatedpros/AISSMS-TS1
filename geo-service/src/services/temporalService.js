/**
 * Computes temporal risk based on current time
 * @returns {number} 0-1
 */
const getTemporalRisk = () => {
    const now = new Date();
    const hour = now.getHours();

    // 1. Time-based Risk
    let risk = 0.05; // Baseline

    // Night (10 PM - 5 AM) -> +0.25
    if (hour >= 22 || hour < 5) {
        risk += 0.25;
    }
    // Peak traffic (8-10 AM, 5-8 PM) -> +0.15
    else if ((hour >= 8 && hour <= 10) || (hour >= 17 && hour <= 20)) {
        risk += 0.15;
    }

    return parseFloat(risk.toFixed(2));
};

/**
 * Checks if it is currently night
 */
const isNightTime = () => {
    const hour = new Date().getHours();
    return (hour >= 19 || hour < 6);
};

module.exports = { getTemporalRisk, isNightTime };
