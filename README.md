# 🧠 Knowledge Builder System

A hybrid symbolic knowledge operating system for Arabic NLP with human-in-the-loop learning.

## 📋 Features

- **Concept Engine**: Manage keywords and semantic mappings
- **Rule Engine**: Define and validate logical rules  
- **Suggestion System**: Auto-suggest new keywords with confidence scoring
- **Knowledge Base**: Persistent storage for concepts, keywords, and rules
- **Admin Panel**: UI for managing and validating knowledge
- **API**: RESTful endpoints for all operations

## 🏗️ Architecture

```
Knowledge Builder System
├── Core Engines
│   ├── Concept Engine
│   ├── Rule Engine
│   ├── Validation Layer
│   └── Suggestion Engine
├── API Server (Node.js/Express)
├── Admin UI (React)
├── Knowledge Base (In-Memory + Persistent)
└── Data Models (TypeScript)
```

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Run tests
npm test
```

## 📁 Project Structure

```
knowledge-builder/
├── src/
│   ├── server/
│   │   ├── index.ts          # Express app entry point
│   │   └── routes/
│   │       ├── concepts.ts    # Concept endpoints
│   │       ├── keywords.ts    # Keyword endpoints
│   │       ├── rules.ts       # Rule endpoints
│   │       └── suggestions.ts # Suggestion endpoints
│   ├── engines/
│   │   ├── ConceptEngine.ts
│   │   ├── RuleEngine.ts
│   │   ├── ValidationEngine.ts
│   │   └── SuggestionEngine.ts
│   ├── types/
│   │   └── index.ts          # TypeScript interfaces
│   ├── database/
│   │   ├── store.ts          # In-memory storage
│   │   └── persistence.ts    # Persistence layer
│   └── utils/
│       ├── validators.ts
│       └── helpers.ts
├── tests/
│   ├── engines/
│   ├── routes/
│   └── utils/
├── data/
│   └── knowledge-base.json   # Initial knowledge data
├── docs/
│   ├── API.md               # API documentation
│   └── ARCHITECTURE.md      # System architecture
├── package.json
├── tsconfig.json
└── README.md
```

## 🔄 Workflow

1. **Add Keywords** → Admin sends keyword via API
2. **Auto-Suggest** → Suggestion Engine proposes concept
3. **Validate** → Human reviews suggestion
4. **Approve/Reject** → System learns from feedback
5. **Apply Rules** → Rule Engine validates consistency
6. **Store** → Knowledge Base updated

## 📚 Knowledge Sources

- Arabic Lexicons (Lisān al-ʿArab)
- Quran & Hadith corpus
- Wikipedia Arabic dump
- Curated Rules (User-defined)

## 🛠️ Technology Stack

- **Backend**: Node.js, Express, TypeScript
- **Frontend**: React, TypeScript (coming soon)
- **Database**: In-Memory (JSON) + Optional: MongoDB
- **Testing**: Jest, Supertest
- **Language**: TypeScript/JavaScript

## 📖 API Endpoints

### Concept Engine
- `GET /api/concepts` - Get all concepts
- `POST /api/concepts` - Create concept
- `GET /api/concepts/:id` - Get concept by ID
- `PUT /api/concepts/:id` - Update concept
- `DELETE /api/concepts/:id` - Delete concept

### Keyword Engine
- `GET /api/keywords` - Get all keywords
- `POST /api/keywords` - Create keyword
- `PUT /api/keywords/:id` - Update keyword
- `DELETE /api/keywords/:id` - Delete keyword
- `GET /api/keywords/search/:word` - Search keywords

### Rule Engine
- `GET /api/rules` - Get all rules
- `POST /api/rules` - Create rule
- `PUT /api/rules/:id` - Update rule
- `PATCH /api/rules/:id/enable` - Enable rule
- `PATCH /api/rules/:id/disable` - Disable rule

### Suggestion Engine
- `GET /api/suggestions` - Get suggestions
- `POST /api/suggestions` - Create suggestion
- `PATCH /api/suggestions/:id/approve` - Approve suggestion
- `PATCH /api/suggestions/:id/reject` - Reject suggestion
- `GET /api/suggestions/pending/all` - Get pending suggestions

## 🧪 Testing

```bash
# Run all tests
npm test

# Watch mode
npm run test:watch

# With coverage
npm test -- --coverage
```

## 🔍 Example Usage

### Create a Concept
```bash
curl -X POST http://localhost:3000/api/concepts \
  -H "Content-Type: application/json" \
  -d '{
    "name": "request_knowledge",
    "description": "طلب المعرفة والاستفسار",
    "category": "actions"
  }'
```

### Add a Keyword
```bash
curl -X POST http://localhost:3000/api/keywords \
  -H "Content-Type: application/json" \
  -d '{
    "word": "يسأل",
    "concept_id": "concept-uuid",
    "weight": 0.9,
    "language": "ar"
  }'
```

### Create a Suggestion
```bash
curl -X POST http://localhost:3000/api/suggestions \
  -H "Content-Type: application/json" \
  -d '{
    "type": "keyword",
    "content": "يستوضح",
    "confidence": 0.78,
    "relatedConcept": "request_knowledge"
  }'
```

## 📝 License

MIT

## 👨‍💻 Author

Eslamawd
