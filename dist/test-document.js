import "dotenv/config";
import { prisma } from "./lib/prisma.js";
async function main() {
    try {
        // 1. Fetch all documents
        const documents = await prisma.documents.findMany({
            include: {
                document_versions: {
                    include: {
                        document_chunks: true,
                    },
                },
            },
        });
        console.log("Total documents:", documents.length);
        // 2. Display document information
        for (const document of documents) {
            console.log("\nDocument:", document.filename);
            console.log("Document ID:", document.id);
            console.log("Owner:", document.user_id);
            console.log("Status:", document.status);
            // 3. Display version information
            for (const version of document.document_versions) {
                console.log("\nVersion:", version.version_number);
                console.log("Version status:", version.status);
                console.log("Total chunks:", version.document_chunks.length);
            }
        }
    }
    catch (error) {
        console.error("Database verification failed:", error);
    }
    finally {
        await prisma.$disconnect();
    }
}
main();
