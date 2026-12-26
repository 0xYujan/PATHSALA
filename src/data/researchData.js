export const researchData = [
  {
    slug: 'ai-research',
    title: 'Language and AI',
    nepali: 'भाषा र एआई',
    summary: 'Teaching machines to handle Nepali and Sanskrit.',
    intro: 'Most language models are trained on English and a handful of other languages. Nepali and Sanskrit build long words from many small parts, which general-purpose tools often split in the wrong places. We work on tokenizers, datasets and fine-tuned models that respect how these languages work.',
    projects: [
      ['Sanskrit tokenizer', 'Uses the rules of classical grammar to split words into roots and endings.', 'In development'],
      ['Nepali language model', 'Fine-tuning open models to improve grammar and context in Nepali.', 'Preparing the dataset'],
    ],
    papers: ['sanskrit-parsers-llm', 'qlora-nepali-llama', 'metadata-palm-leaf'],
    faqs: [
      ['Will the code be public?', 'That is our aim. We plan to release the tokenizer and datasets under open licenses when they are ready.'],
      ['Can postgraduate students take part?', 'Yes. See our research programs, or write to us with your proposal.'],
    ],
  },
  {
    slug: 'blockchain-research',
    title: 'Blockchain and digital identity',
    nepali: 'ब्लकचेन र डिजिटल पहिचान',
    summary: 'Proving a qualification is real without exposing private data.',
    intro: 'Paper certificates are easy to forge and slow to check. We study how zero-knowledge proofs could let a graduate prove they hold a qualification without showing their transcript or personal details.',
    projects: [
      ['Student credential registry', 'A prototype for checking academic certificates without calling the university.', 'Prototype'],
      ['Private auditing', 'Verifying transactions without revealing user data.', 'Planning'],
      ['Smart contract scanner', 'A tool that checks Rust contracts for common security faults.', 'In development'],
    ],
    papers: ['decentralized-zk-credentials'],
    faqs: [
      ['Which networks do you work with?', 'Mainly Ethereum-compatible networks and Solana.'],
      ['Is the credential registry in use?', 'Not yet. It is a research prototype.'],
    ],
  },
  {
    slug: 'digital-transformation-research',
    title: 'Digital transformation',
    nepali: 'डिजिटल रूपान्तरण',
    summary: 'What happens when an office moves from paper to software.',
    intro: 'New systems often fail because of habits and incentives, not code. We study how public offices, schools and companies adopt digital tools, where they get stuck and what helps.',
    projects: [
      ['Digital adoption in public services', 'How municipal offices adapt to digital systems.', 'Field study'],
      ['AI tools in software teams', 'What slows teams down when they add AI coding assistants.', 'Completed'],
    ],
    papers: [],
    faqs: [
      ['Can we commission a study?', 'Yes. We carry out workplace studies under a non-disclosure agreement.'],
      ['Do you study remote work?', 'Yes, including how distributed teams share knowledge.'],
    ],
  },
]

export const labs = [
  { name: 'Computational Linguistics Lab', lead: 'Shiva Regmi', text: 'Grammar rules, word analysis and language models for Sanskrit and South Asian languages.' },
  { name: 'Decentralized Systems and Cryptography Lab', lead: 'Biraj Devkota', text: 'Private, verifiable credentials built on zero-knowledge proofs.' },
  { name: 'Future Systems Lab', lead: 'Yujan Adhikari', text: 'Training and running models on limited hardware, including phones.' },
]

export const papers = [
  {
    slug: 'sanskrit-parsers-llm',
    title: 'Sanskrit grammar parsers as a rule-based semantic layer in translation models',
    category: 'Language and AI',
    year: '2025',
    authors: 'S. Regmi, Y. Adhikari',
    abstract: 'Looks at whether rules from Panini’s Ashtadhyayi, added to a neural translation model, can reduce grammatical errors in Sanskrit-to-English translation.',
  },
  {
    slug: 'decentralized-zk-credentials',
    title: 'Verifying academic credentials with zk-SNARKs on public ledgers',
    category: 'Cryptography',
    year: '2024',
    authors: 'B. Devkota, S. Regmi',
    abstract: 'Proposes a way for students to prove their transcripts and graduation without revealing personal details to the institution that checks them.',
  },
  {
    slug: 'qlora-nepali-llama',
    title: 'QLoRA training on low-resource languages: a Nepali Llama case study',
    category: 'Language and AI',
    year: '2024',
    authors: 'Y. Adhikari, B. Devkota',
    abstract: 'Records memory use and tuning choices when fine-tuning a Llama 3 adapter on Nepali conversational data with modest hardware.',
  },
  {
    slug: 'metadata-palm-leaf',
    title: 'Structured metadata for digitizing palm-leaf manuscripts',
    category: 'Digital humanities',
    year: '2023',
    authors: 'S. Regmi, L. Shrestha',
    abstract: 'Introduces a set of metadata fields for scanned palm-leaf manuscripts, designed to work with RDF and search indexing.',
  },
]
