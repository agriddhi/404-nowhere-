const fs = require("fs");
const ids = process.argv.slice(2);
(async () => {
  for (const id of ids) {
    const r = await fetch(`https://collectionapi.metmuseum.org/public/collection/v1/objects/${id}`);
    const j = await r.json();
    const lines = [
      `OBJ ${id}`,
      `  isPublicDomain: ${j.isPublicDomain}`,
      `  title: ${j.title}`,
      `  department: ${j.department}`,
      `  objectName: ${j.objectName}`,
      `  period: ${j.period}`,
      `  date: ${j.objectDate}`,
      `  culture: ${j.culture}`,
      `  medium: ${j.medium}`,
      `  geography: ${j.geographyType} ${j.country}`,
      `  image: ${j.primaryImage}`,
      `  creditLine: ${j.creditLine}`,
      `  url: ${j.objectURL}`,
    ];
    console.log(lines.join("\n"));
  }
})();
