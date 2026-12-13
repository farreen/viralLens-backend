import { prisma } from "../src/lib/prisma.js";
import "dotenv/config";
async function main() {
    try {
        const count = await prisma.documents.count();
        console.log("Database connected successfully!");
        console.log("Total documents:", count);
    }
    catch (error) {
        console.error("Database connection failed:", error);
    }
    finally {
        await prisma.$disconnect();
    }
}
main();
