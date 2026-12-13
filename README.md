# ViralLens – AI-Powered PDF Question Answering

ViralLens is an AI-powered document question-answering application that allows users to upload PDF documents and ask questions about their content.

It uses Retrieval-Augmented Generation (RAG) to retrieve relevant information from uploaded documents and generate context-aware answers using Google's Gemini models.

The goal is to provide answers grounded in the uploaded documents rather than relying only on the language model's general knowledge.

## Live Demo

- **Frontend:** https://virallens.vercel.app
- **Backend:** https://virallens-backend-0b44a.containers.snapdeploy.app
- **GitHub:** Add your repository URL here.

## Features

- User authentication using Clerk.
- PDF document upload.
- PDF text extraction and page-aware processing.
- Text chunking for efficient retrieval.
- Vector embeddings generated using Gemini.
- Vector storage and similarity search using PostgreSQL and pgvector.
- AI-powered question answering using Gemini.
- Retrieval of relevant document chunks before answer generation.
- Page and chunk references to help users identify the source of information.
- User-scoped document retrieval.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js, React, TypeScript |
| Styling | Tailwind CSS |
| Backend | Node.js, Express.js, TypeScript |
| Authentication | Clerk |
| Database | Neon PostgreSQL |
| ORM | Prisma |
| Vector Search | pgvector |
| Embeddings | Google Gemini Embedding API |
| Answer Generation | Google Gemini |
| PDF Processing | pdfjs-dist |
| Deployment | Vercel, SnapDeploy |

## Architecture

The application follows a frontend-backend architecture.

- **Frontend:** Handles authentication, document uploads, and the chat interface.
- **Backend:** Handles PDF processing, embedding generation, retrieval, and answer generation.
- **Database:** Stores document information, versions, chunks, embeddings, and chat-related records.

## How It Works

### 1. PDF Upload

The user signs in and uploads a PDF document.

The backend validates the uploaded file and processes its contents.

### 2. Text Extraction

The PDF is processed using `pdfjs-dist`.

Text is extracted while retaining page information so that retrieved content can be associated with its original page.

### 3. Text Chunking

Extracted text is divided into smaller chunks.

Chunking makes it easier to retrieve relevant sections instead of passing the entire document to the language model.

### 4. Embedding Generation

Each text chunk is converted into a vector embedding using Google's Gemini embedding model.

These embeddings represent the semantic meaning of the text.

### 5. Vector Storage

The document chunks and their embeddings are stored in PostgreSQL using pgvector.

Document versions are maintained so that retrieval can use the appropriate processed version.

### 6. Question Answering

When a user asks a question:

1. The question is converted into an embedding.
2. Relevant document chunks are retrieved using vector similarity search.
3. Retrieved content is provided as context to Gemini.
4. Gemini generates an answer based on the retrieved information.
5. Relevant source information is returned to help identify where the answer came from.

### RAG Workflow

```text
              PDF Upload
                  |
                  v
           PDF Text Extraction
                  |
                  v
             Text Chunking
                  |
                  v
          Gemini Embeddings
                  |
                  v
       PostgreSQL + pgvector
                  |
                  |
           User Question
                  |
                  v
         Question Embedding
                  |
                  v
          Similarity Search
                  |
                  v
        Relevant Text Chunks
                  |
                  v
         Gemini Answer Model
                  |
                  v
          Answer + Sources
```

## Project Structure

```text
virallens/
│
├── frontend/
│   ├── app/
│   ├── components/
│   ├── src/
│   └── package.json
│
├── backend/
│   ├── prisma/
│   ├── src/
│   │   ├── middleware/
│   │   ├── routes/
│   │   └── ...
│   ├── prisma.config.ts
│   └── package.json
│
└── README.md
```

*Adjust the folder structure above if your actual repository differs.*

## Getting Started

### Prerequisites

- Node.js
- npm
- PostgreSQL database with pgvector enabled
- Clerk account
- Google AI Studio API key

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd virallens
```

### 2. Configure the Backend

```bash
cd backend
npm install
```

Create a `.env` file inside the backend directory:

```env
PORT=5000
DATABASE_URL=your_neon_database_url
GEMINI_API_KEY=your_gemini_api_key
CLERK_SECRET_KEY=your_clerk_secret_key
FRONTEND_URL=http://localhost:3000
```

Generate the Prisma client:

```bash
npx prisma generate
```

Start the backend:

```bash
npm run dev
```

### 3. Configure the Frontend

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env.local` file:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
```

Add any other Clerk variables required by your frontend configuration.

Start the frontend:

```bash
npm run dev
```

Open:

http://localhost:3000





## Technical Decisions and Trade-offs

### Why RAG?

Sending an entire document to an LLM for every question can be inefficient.

RAG retrieves relevant sections first and provides them as context to the model. This helps reduce unnecessary token usage and makes answers more relevant to the uploaded document.

### Why PostgreSQL and pgvector?

Using PostgreSQL with pgvector allows relational document data and vector embeddings to be stored in the same database.

This avoids introducing a separate vector database for the current application.

### Why Gemini?

Gemini provides embedding generation and answer generation through Google's API, allowing the application to use one AI provider for both stages.

### Why Page-aware Chunking?

Preserving page information makes it possible to connect retrieved text back to its original document location.

This improves traceability and helps users verify answers.

## Limitations and Future Improvements

The current implementation has some limitations:

- Uploaded PDF files are stored on the backend's local filesystem. On hosting platforms with ephemeral storage, files may not survive restarts or redeployments.
- Object storage can be introduced for reliable long-term PDF storage.
- Retrieval quality depends on chunking, embedding quality, and similarity search.
- More advanced retrieval techniques, such as hybrid search and reranking, could improve retrieval accuracy.
- Chat history persistence and conversation management can be improved.
- Automated evaluation datasets could be added to measure retrieval accuracy and answer quality.

## Security Considerations

- Authentication is handled using Clerk.
- Document retrieval is scoped to the authenticated user.
- API keys and database credentials are maintained as environment variables.
- Uploaded files are validated by the backend.
- CORS is configured to allow the intended frontend origin.

## AI-Assisted Development

AI tools were used as development assistants for debugging, understanding implementation approaches, and reviewing code.

AI-generated suggestions were not treated as automatically correct. They were checked against the actual code, TypeScript errors, API responses, and application behavior.

### Example of an Incorrect Assumption

During deployment debugging, the application worked locally but frontend requests to the deployed backend failed.

The initial debugging focused on API URL configuration. On inspecting the backend configuration, it became clear that CORS and Clerk's `authorizedParties` were allowing only `http://localhost:3000`.

The configuration was updated to support the deployed frontend origin through an environment variable.

This highlighted the importance of checking browser network errors and backend configuration instead of relying only on AI-generated explanations.

## What I Would Improve Next

Given more development time, I would prioritize:

1. Persistent PDF storage using object storage.
2. Better retrieval evaluation and relevance testing.
3. Hybrid retrieval and reranking.
4. Persistent chat history and conversation management.
5. Improved error handling, logging, and monitoring.

## License

This project was developed as part of a technical assignment.
