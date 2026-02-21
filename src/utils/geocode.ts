export async function getGeocode(locationName: string) {
    // Placeholder for geocoding logic (e.g., Google Maps API or OpenStreetMap)
    // For the hackathon demo, we return fixed coordinates if it matches "Navale Bridge"
    // or random coordinates nearby Pune.

    if (locationName.toLowerCase().includes('navale bridge')) {
        return {
            latitude: 18.4575,
            longitude: 73.8333,
        };
    }

    // Default to a central location in Pune
    return {
        latitude: 18.5204,
        longitude: 73.8567,
    };
}
