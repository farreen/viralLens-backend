
import { createChunks } from "./services/chunk.service.js";

const pages = [
  {
    pageNumber: 1,
    text: "My name is Samin. I am applying for a course. My nationality is Indian. I live in Bihar.",
  },
];

const chunks = createChunks(pages, 40, 10);

console.log(JSON.stringify(chunks, null, 2));
