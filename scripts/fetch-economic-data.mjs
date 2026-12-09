import { writeFile } from "node:fs/promises";

const urls = {
  interest:
    "https://www.boi.org.il/PublicApi/GetInterest",

  dollar:
    "https://www.boi.org.il/PublicApi/GetExchangeRate?key=USD",

  cpi:
    "https://api.cbs.gov.il/index/data/price?id=120010&format=json&download=false&last=2"
};

async function fetchData(url) {
  const response = await fetch(url, {
    headers: {
      "User-Agent": "Sela-Economic-Ticker/1.0",
      "Accept": "application/json"
    },
    signal: AbortSignal.timeout(20000)
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${url}`);
  }

  return response.json();
}

async function main() {
  try {
    const [interest, dollar, cpi] = await Promise.all([
      fetchData(urls.interest),
      fetchData(urls.dollar),
      fetchData(urls.cpi)
    ]);

    const latestCpi = cpi.month[0].date[0];

    const values = [
      interest.currentInterest,
      dollar.currentExchangeRate,
      dollar.currentChange,
      latestCpi.percent,
      latestCpi.percentYear,
      latestCpi.currBase.value
    ];

    if (!values.every(Number.isFinite)) {
      throw new Error("Invalid economic data");
    }

    const economicData = {
      interest: {
        bankRate: interest.currentInterest,
        primeRate: Number(
          (interest.currentInterest + 1.5).toFixed(2)
        ),
        nextDecision: interest.nextInterestDate,
        lastPublished: interest.lastPublishedDate
      },

      dollar: {
        rate: dollar.currentExchangeRate,
        change: dollar.currentChange,
        lastUpdate: dollar.lastUpdate
      },

      cpi: {
        value: latestCpi.currBase.value,
        monthlyChange: latestCpi.percent,
        yearlyChange: latestCpi.percentYear,
        month: latestCpi.month,
        monthName: latestCpi.monthDesc,
        year: latestCpi.year
      },

      updatedAt: new Date().toISOString()
    };

    await writeFile(
      new URL("../economic-data.json", import.meta.url),
      JSON.stringify(economicData, null, 2),
      "utf8"
    );

    console.log("Economic data updated successfully!");
    console.log(economicData);

  } catch (error) {
    console.error("Failed to update economic data:", error);
    process.exitCode = 1;
  }
}

main();