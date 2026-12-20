// Paths are relative to each project's repository at the reviewed revision.
export const caseStudies = {
  Academia: {
    revision: "32d389564e1b63ba48d2c3025de31d9b6442377e",
    sources: ["backend/main.py", "backend/rag.py", "backend/podcast.py"],
    problem:
      "A student revising from several PDFs needs to ask questions about a specific reading and listen to a recap away from the screen.",
    flows: [
      ["PDF upload", "pypdf text", "Gemini embedding", "Supabase"],
      ["Question", "Query embedding", "Document matches", "Gemini answer"],
      ["Reading text", "Dialogue script", "Edge TTS", "Podcast audio"],
    ],
    challenge:
      "A similar document can distract from the assigned reading. The search passes selected filenames to Supabase and requests up to five matches with a 0.5 similarity threshold. Podcast generation runs as a background task so the request can return before narration finishes.",
    result:
      "The chat combines matched documents into one context. Each PDF gets a single embedding, so a short passage can be hard to retrieve in a long book. The script generator uses the first 5,000 characters of its input, which can leave later material out of the recap.",
  },
  cineai: {
    revision: "da7919ffed684305bcff45e092f720a321f99ad3",
    sources: ["movie-backend/injest.py", "movie-backend/main.py"],
    problem:
      "A viewer remembers the mood of a story but has forgotten its title. How can a description like “two strangers stranded far from home” lead to a film?",
    flows: [
      ["TMDB films", "Title + overview", "MiniLM", "Qdrant index"],
      ["Search phrase", "MiniLM", "Cosine search", "Ranked films"],
    ],
    challenge:
      "Encoding the catalogue on every search would add work for every viewer. The ingestion script computes 384-dimensional vectors ahead of time. FastAPI uses the same MiniLM model for incoming queries so both sides of the comparison share a vector space.",
    result:
      "For similar films the API requests one extra candidate, removes the original movie and trims the list. Query encoding and the Qdrant round trip still contribute to response time. Cold-start and warm-query latency remain unmeasured.",
  },
  leafcompass: {
    revision: "02bd03a7c00f22217f6817332162d3d518cd0021",
    sources: [
      "model training/Crop_Disease_Detection/Plant_Disease_Prediction_CNN_Image_Classifier (1).ipynb",
      "backend/main.py",
    ],
    problem:
      "A grower has a photo of a leaf and needs a starting point for identifying visible disease symptoms.",
    flows: [
      ["Labelled leaves", "Scale pixels", "80/20 split", "CNN training"],
      ["Uploaded photo", "FastAPI", "Keras classifier", "Class + score"],
    ],
    challenge:
      "The training pipeline rescales pixel values to the 0–1 range. Two convolution stages with 32 and 64 filters extract local patterns. Max pooling reduces the feature maps before a 256-unit dense layer combines them for classification.",
    result:
      "The saved notebook reports 85.31% accuracy on its validation split after five training epochs. That score covers images from the training dataset’s distribution. Performance on independent field photos under different lighting remains unverified.",
  },
  nyaya: {
    revision: "81c0d3e2518b211b3182946cd6c61c1576d6494f",
    sources: ["backend/ingest.py", "backend/main.py"],
    problem:
      "Someone researching Indian law needs to distinguish a constitutional passage from a mapping between an older IPC section and its BNS counterpart.",
    flows: [
      ["Question", "MPNet embedding", "Pinecone", "Text + record IDs"],
      ["BNS question", "Topic match", "IPC / BNS mapping", "Rule context"],
    ],
    challenge:
      "Constitution searches request three candidates and keep matches scoring above 0.30. The backend passes their text to the language model and returns their IDs with the answer. BNS mode looks up topics in a separate mapping table.",
    result:
      "The response identifies retrieved records or labels the BNS database. If no source matches, it falls back to a generic knowledge-base label. That label provides no traceable citation. Readers should check the original legal text before relying on an answer.",
  },
  astraflow: {
    revision: "8f8455fc9717a3e494b1408064fd41be34f0b0cb",
    sources: ["backend/main.py", "astra-frontend/src/components/ASTraFlow.jsx"],
    problem:
      "Nested conditions and loops are difficult to follow line by line. A reader needs to see where paths diverge and where an iteration returns.",
    flows: [
      ["Source code", "Tree-sitter", "Syntax tree", "Nodes + edges"],
      ["Nodes + edges", "Dagre layout", "React Flow", "Interactive graph"],
    ],
    challenge:
      "Python, JavaScript and C++ use different grammar rules. The backend chooses a parser for the language, then walks the syntax tree to translate selected statements into a shared graph. Dagre handles top-to-bottom positioning in the browser.",
    result:
      "Readers can inspect decisions and loops without running the program. The walker handles a defined subset of syntax and shortens some labels to 40 characters. Runtime values and the path taken by a particular input remain unknown.",
  },
  flood: {
    revision: "a5a06c12ecc7891d0b9dc79979e22cfcef98ee80",
    sources: ["app.py"],
    problem:
      "How might a change in local weather affect a model’s flood-risk classification between today and tomorrow?",
    flows: [
      ["OpenWeather", "Four features", "Scaler + model", "Current class"],
      [
        "Current weather",
        "Four predictors",
        "Scaler + model",
        "Next-day class",
      ],
    ],
    challenge:
      "Rainfall, temperature, wind speed and humidity must reach the scaler in the same order for both estimates. Separate predictors estimate tomorrow’s four inputs before the flood classifier runs again.",
    result:
      "The Flask endpoint returns High or Low for each day. Tomorrow’s estimate also inherits errors from the weather models. Evaluating it would require dated observations and a count of missed floods and false alarms. This demonstration is unsuitable for emergency decisions.",
  },
  soulscript: {
    revision: "cadde4f2e400a5ecc06227856ee285cf311d6597",
    sources: ["src/CreatorPage.jsx", "src/RevealPage.jsx"],
    problem:
      "A digital gift should let the recipient uncover a memory at their own pace. A scratch card turns the reveal into a gesture they control.",
    flows: [
      ["Gift link", "Decode data", "React scene", "Memory card"],
      [
        "Touch or mouse",
        "Local coordinates",
        "Canvas eraser",
        "Photo revealed",
      ],
    ],
    challenge:
      "Framer Motion handles the larger scene transitions and scroll effects. The scratch surface has a different job. It paints its coating when opened and uses destination-out compositing to erase a circle at each pointer position.",
    result:
      "Each stroke updates the canvas directly, avoiding a React render for each erased patch. The brush uses a 35-pixel radius in canvas coordinates. Frame rate on slower devices and consistency across display densities still need measurement.",
  },
};
