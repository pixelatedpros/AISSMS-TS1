const dotenv = require('dotenv');
const path = require('path');
dotenv.config({ path: path.resolve(__dirname, '.env.local') });

// We use ts-node/register to allow importing TS files in a JS script
require('ts-node/register');

const { extractWithAI } = require('./src/lib/scraper/ai');

async function test() {
    console.log("--- AI EXTRACTION DIAGNOSTIC ---");
    console.log("Gemini Key:", process.env.GEMINI_API_KEY ? "PRESENT" : "MISSING");
    console.log("OpenAI Key:", process.env.OPENAI_API_KEY ? "PRESENT" : "MISSING");

    const sampleText = "Tragic accident at Navale Bridge: Three killed and five injured after a speeding truck lost control and rammed into multiple vehicles. Local police suspects brake failure. The driver has been detained for medical examination.";

    console.log("\nSample Text:", sampleText);
    console.log("\nAttempting extraction...");

    try {
        const result = await extractWithAI(sampleText);
        if (result) {
            console.log("\n Extraction SUCCESS!");
            console.log(JSON.stringify(result, null, 2));
        } else {
            console.log("\n Extraction FAILED: Returned null.");
        }
    } catch (e) {
        console.error("\n CRASH during extraction:", e);
    }
}

test();
