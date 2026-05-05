import { getReportData } from "./report-queries";

async function test() {
  console.log("Running getReportData test...");
  try {
    const start = new Date("2020-01-01");
    const end = new Date();
    const data = await getReportData(start, end);
    console.log("Result:", data);
    if (!Array.isArray(data)) {
      throw new Error("Result should be an array");
    }
    console.log("Test PASSED");
  } catch (error) {
    console.error("Test FAILED:", error);
    process.exit(1);
  }
}

test();
