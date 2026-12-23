export const projects = [
  {
    title: "TG2Scout",
    description: `A reproducible molecular-generation workflow investigating human TG2 inhibitors for celiac disease. Uses R and SQL in DuckDB to curate assay measurements and select six reference compounds, then pretrained REINVENT4 Mol2Mol to generate candidates with traceable provenance. Structural checks retained 54 candidates distinct from the references. Experimental TG2 structures guide receptor selection; covalent docking validation is ongoing.`,
    technologies: ["R", "SQL", "DuckDB", "Python", "REINVENT4", "RDKit", "PyTorch"],
    projectUrl: "https://github.com/Raiden-Makoto/TG2Scout",
    demoAvailable: false,
    releaseDate: "2027-01-11",
  },
  {
    title: "QQwen3.5 Spam",
    description: `Text-only PyTorch implementation of Qwen/Qwen3.5-2B-Base (skipping the 331M vision tower and 61M checkpoint-only MTP head) for multi-class spam detection, but with a twist! Two Cayley Unitary Adapters (CUAs) are hidden among the attention layers to investigate whether they can provide meaningful performance improvements. CUA execution is simulated  with realistic IBM Heron noise. Details to follow!`,
    technologies: ["Python", "PyTorch", "Transformers", "Qiskit"],
    projectUrl: "https://github.com/Raiden-Makoto/QQwen3.5-Spam",
    demoAvailable: false,
    releaseDate: "2026-12-28",
  },
  {
    title: "HikariLM",
    description: `HikariLM is a local AI chat app and code editor for Apple Silicon Macs.
    It runs one large MLX model at a time, with Qwen3.5-9B for chat and image handling, Gemma 4 Coder for code, and DeepSeek-V4-Pro-Qwen3.5-9B for deep reasoning. Attach documents, generate and edit images with FLUX.2. Chats and files stay on your Mac. Models mentioned above are recommendations; you can use any local model that fits in your RAM.`,
    technologies: ["Python", "Bash", "Node.js", "HTML/CSS"],
    image: "hikarilm.svg",
    projectUrl: "https://github.com/Raiden-Makoto/HikariLM",
    demoAvailable: false,
    releaseDate: "2026-11-11",
  },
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
  },
  {
    title: "WheresMyBus 2.0",
    description: `A is full-stack transit tracking platform that processes live GTFS-RT
    telemetry and service advisories, transforming raw transit data into sub-second, actionable insights for TTC users.`,
    technologies: ["React", "FastAPI", "Docker", "SupaBase", "SQL"],
    image: "900express.png",
    projectUrl: "https://wheresmybus.vercel.app/",
    demoAvailable: true,
    releaseDate: "2026-01-11",
  },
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
  },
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
