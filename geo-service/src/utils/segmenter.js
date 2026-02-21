const { getDistance } = require('./haversine');

/**
 * Splits a road's node sequence into segments of roughly equal length.
 * @param {Array} nodes [{lat, lon}]
 * @param {number} segmentLengthKm Target length for each segment
 * @param {Object} centerPoint {lat, lon}
 * @returns {Array} List of segments with metadata
 */
const segmentRoad = (nodes, segmentLengthKm, centerPoint) => {
    if (!nodes || nodes.length < 2) return [];

    let segments = [];
    let currentSegmentNodes = [nodes[0]];
    let accumulatedDistance = 0;
    
    // Find absolute distances from center to identify km_markers
    // This is simplified: it labels segments relative to the 0 starting point
    // We will re-center them after
    
    for (let i = 0; i < nodes.length - 1; i++) {
        const d = getDistance(nodes[i].lat, nodes[i].lon, nodes[i+1].lat, nodes[i+1].lon);
        accumulatedDistance += d;
        currentSegmentNodes.push(nodes[i+1]);

        if (accumulatedDistance >= segmentLengthKm) {
            segments.push({
                nodes: [...currentSegmentNodes],
                length: accumulatedDistance
            });
            currentSegmentNodes = [nodes[i+1]];
            accumulatedDistance = 0;
        }
    }

    // Add remaining partial segment
    if (currentSegmentNodes.length > 1) {
        segments.push({
            nodes: currentSegmentNodes,
            length: accumulatedDistance
        });
    }

    return segments;
};

module.exports = { segmentRoad };
