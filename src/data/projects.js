export const projects = [
  {
    title: "HikariLM",
    description: `HikariLM is a local AI chat app and code editor for Apple Silicon Macs.
    It runs one large MLX model at a time, with Qwen3 14B for chat, Gemma 4 Coder for code,
    and Gemma 4 OptiQ for reading images. Attach documents, generate and edit images with FLUX.2
    and LoRA support, dictate with Whisper, or hear replies with Kokoro. Chats and files stay on your Mac.`,
    technologies: ["Python", "Bash", "Node.js", "HTML/CSS"],
    image: "hikarilm.svg",
    projectUrl: "https://github.com/Raiden-Makoto/HikariLM",
    demoAvailable: false,
    isFeatured: true,
    releaseDate: "2026-10-29",
  },
  /*{
    title: "Paimon.AI",
    description: `Your Genshin Impact theorycrafting AI chatbot with Retrieval-Augmented Generation.
    Not affiliated with, endorsed by, or connected to HoYoverse / miHoYo / Cognosphere`,
    technologies: ["PyTorch", "Gradio"],
    image: "paimonai.png",
    projectUrl: "https://42cummer-paimon-ai.hf.space/",
    demoAvailable: true,
    isFeatured: true,
    releaseDate: "2026-07-06",
  },*/
  /*{
    title: "Maps for Transit",
    description: `A map-based transit trip planner for Metro Vancouver (TransLink). Search places,
    plan multi-leg journeys, and follow live directions on an interactive map — with GTFS-Realtime departures,
    service alerts, and live vehicle tracking. Also includes an AI planner that builds a full day-out itinerary from a set of places.`,
    technologies: ["React", "TypeScript", "Express", "Node.js", "Vite"],
    image: "R9566.jpg",
    projectUrl: "https://my-transit-app-beryl.vercel.app/",
    demoAvailable: true,
    releaseDate: "2026-06-20",
    isFeatured: true
  },*/
  {
    title: "sherLock - GenAI Genesis 26",
    description: `A Multimodal agentic system that proactively stops financial
    fraud by analyzing web pages for scam signals and live audio for deepfakes, using WhisperAI
    and Qwen2.5-3b-Instruct.`,
    technologies: ["Python", "Transformers", "Swift", "JavaScript"],
    image: "sherlock.png",
    projectUrl: "https://youtu.be/yn6imJyccLo",
    demoAvailable: true,
    releaseDate: "2026-03-15",
    isFeatured: true
  },
  {
    title: "QwenInferenceEngine",
    description: `A custom-built, highly optimized Large Language Model inference engine for Apple Silicon,
    written entirely from scratch in Swift and Metal. This project bypasses standard heavyweight wrappers
    to provide a raw, bare-metal implementation of the Qwen2.5-1.5B-Instruct architecture.
    Features custom 4-bit quantization, stateful byte-pair tokenization,
    and dynamic probabilistic sampling for real-time conversational AI.`,
    technologies: ["SafeTensors", "Metal Shading Language", "Swift", "LLMs"],
    image: "qwenmps.gif",
    projectUrl: "https://github.com/Raiden-Makoto/QwenInferenceEngine",
    demoAvailable: false,
    releaseDate: "2026-02-17",
    isFeatured: true
  },
  {
    title: "WheresMyBus 2.0",
    description: `WheresMyBus is full-stack transit tracking platform that processes live GTFS-RT
    telemetry and service advisories, transforming raw transit data into sub-second, actionable insights for TTC users.`,
    technologies: ["React", "FastAPI", "Docker", "SupaBase", "SQL"],
    image: "900express.png",
    projectUrl: "https://wheresmybus.vercel.app/",
    demoAvailable: true,
    isFeatured: true,
    releaseDate: "2026-01-11",
  },
  /*{
    title: "ErasLang",
    description: `A Taylor Swift-themed esoteric language mapping lyrics to low-level integer logic. Features a React IDE with autocomplete, 
    a custom glassmorphism UI with album-themed backgrounds, and a Vercel API bridge connecting to a Python transpiler. 
    All code is transpiled to Python and executed in a sandboxed environment.`,
    technologies: ["Python", "React.js", "FastAPI", "Monaco Editor"],
    image: "eraslang.png",
    projectUrl: "https://eras-lang-ide.vercel.app/",
    demoAvailable: true,
    releaseDate: "2026-01-07",
    isFeatured: true
  },*/
  {
    title: "BroteinShake",
    description: `A Dockerized protein design platform (Gradio 5.x) bridging the gap between generative sequence design (ProteinMPNN) 
    and structural validation (ESMFold). Engineered 'Sample 18,' a de novo lead candidate targeting the 3KAS scaffold, achieving 
    0.751 Å RMSD and a pLDDT > 90. Features dynamic chain-masking and hardware-accelerated 3D WebGL rendering for structural filtering.`,
    technologies: ["Python", "Docker", "Gradio", "PyTorch"],
    image: "sample18spin.gif",
    demoAvailable: true,
    projectUrl: "https://42cummer-broteinshake.hf.space/",
    releaseDate: "2026-01-04",
    isFeatured: true
  },
  /*{
    title: "Genshinfy",
    description: `Created a machine learning pipeline for neural style transfer and image-similarity matching using DINOv2 and Faiss.
    Implemented a Gradio application to generate anime-style avatars from user headshots.`,
    technologies: ["Transformers", "PyTorch", "Gradio", "DinoVision"],
    image: "genshinfy.png",
    projectUrl: "https://42cummer-genshinfyv2.hf.space/",
    demoAvailable: true,
    releaseDate: "2025-04-15",
    isFeatured: false
  },*/
  {
    title: "QNetGAN (v3)",
    description: `Designed a hybrid quantum-classical graph generative adversarial network (QNetGAN) for small molecule synthesis.
    Achieved an 80% chemical validity rate according to Lipinski's Rule of Five using Pennylane-PyTorch integration.`,
    technologies: ["PennyLane", "PyTorch"],
    image: "funkymols.png",
    projectUrl: "https://github.com/Raiden-Makoto/QWGraphGAN-GP",
    demoAvailable: false
  }
];
