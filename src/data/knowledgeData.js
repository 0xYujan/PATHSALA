export const learningPaths = [
  {
    id: 'foundations',
    title: 'Software and web foundations',
    text: 'Start here if you are new to programming.',
    steps: [
      ['Python', 'Variables, loops, functions, lists and simple algorithms.'],
      ['Git', 'Branches, repositories and pull requests.'],
      ['Web basics', 'HTML, CSS and a first look at JavaScript.'],
      ['React and Next.js', 'Components, state, routing and loading data.'],
    ],
  },
  {
    id: 'advanced',
    title: 'AI engineering and cryptography',
    text: 'For developers who are comfortable with Python and APIs.',
    steps: [
      ['Vector databases', 'Embeddings, similarity and search with pgvector.'],
      ['Retrieval-augmented generation', 'Splitting documents, finding the right passage and answering from it.'],
      ['Fine-tuning with QLoRA', 'Preparing data and training small adapter layers.'],
      ['Zero-knowledge proofs', 'Writing Circom circuits and checking proofs.'],
    ],
  },
]

export const glossary = [
  { term: 'Fine-tuning', definition: 'Training an existing model a little further on your own examples, so it does one job better.', category: 'AI' },
  { term: 'pgvector', definition: 'A PostgreSQL extension that stores embeddings and searches them inside an ordinary database.', category: 'Databases' },
  { term: 'QLoRA', full: 'Quantized Low-Rank Adaptation', definition: 'A way to fine-tune a large model on modest hardware. The model is loaded in 4-bit precision and only small adapter layers are trained.', category: 'AI' },
  { term: 'RAG', full: 'Retrieval-Augmented Generation', definition: 'The model looks up relevant documents before it answers, so that the answer rests on real sources and is less likely to be made up.', category: 'AI' },
  { term: 'SSR', full: 'Server-Side Rendering', definition: 'The server builds the page before sending it, so that visitors and search engines receive finished HTML.', category: 'Web' },
  { term: 'Tokenizer', definition: 'The part of a language model that splits text into pieces. Poor splitting is a common reason models struggle with Nepali and Sanskrit.', category: 'Language' },
  { term: 'Vector database', definition: 'A database that finds items by meaning instead of exact words.', category: 'Databases' },
  { term: 'zk-SNARK', full: 'Zero-Knowledge Succinct Non-Interactive Argument of Knowledge', definition: 'A short proof that something is true, which reveals nothing else about it.', category: 'Cryptography' },
]

export const toolDirectories = [
  ['AI and language', ['PyTorch', 'Hugging Face Transformers', 'LangChain', 'LlamaIndex', 'TensorFlow']],
  ['Databases', ['PostgreSQL with pgvector', 'Redis', 'Qdrant', 'Pinecone', 'SQLite']],
  ['Web and backend', ['FastAPI', 'Next.js', 'Vite', 'Docker', 'Kubernetes']],
]
