   # BotMei
  
    A multi-feature WhatsApp bot built with **Node.js** and **@whiskeysockets/baileys**, featuring a modular event-driven architecture with AI
    integrations, media utilities, and automated group moderation. 
  
    ## Features 
  
    - **AI & Audio**
      - Conversational AI & reasoning (`gemini.js`, `gpt3.js`, `reasoner.js`)
      - Speech-to-text transcription (`transcribe.js`) 
      - Text-to-Speech via Google TTS (`gtts.js`)
      - Media AI workflows referenced in `help` (e.g., `txt2img` / Stable Diffusion, `faceswap`)
    - **Media, Search & Tools**
      - Media downloaders (including MediaFire)
      - Search utilities (including music/lyrics search via `musixsearch.js`)
      - Sticker & content maker tools (`maker.js`, `exif.js`)
      - File upload helpers (`catbox`, `telegraph`, `tmpfiles`)
    - **Group Moderation & Automation**
      - Anti-link and bad-word filtering
      - Reactions, relationship commands, and group management
      - Automatic call rejection/blocking (configurable)
      - Optional auto-read status/stories (`autoreadsw`)
    - **User & Owner Management**
      - Role-based access, banned users, energy, and premium systems
      - Configurable AI logic profile and owner commands
      - Local JSON-based storage (`toolkit/db/`)
    - **Localization & Authentication**
      - Bilingual support: **English (`en`)** and **Indonesian (`id`)**
      - Automatic QR code terminal authentication (supports pairing code mode)
  
    ## Project Structure
  
    ```text 
    botmei/
    ├── connection/
    │   └── systemConnext.js     # Connection & reconnect handling
    ├── helpers/
    │   ├── Events/              # Modular command handlers (ai, downloader, group, maker, owner, search, tools, tts, etc.) 
    │   ├── client.js            # Core message helper 
    │   ├── events.js            # Event emitter
    │   ├── initialize.js        # Bot initialization
    │   ├── interactive.js       # Interactive handlers
    │   ├── reaction.js          # Reaction handlers 
    │   ├── stubTypeMsg.js       # Group/stub message handling
    │   └── utils.js    	# Utility helpers
    ├── machine/                 # AI & media engines (gemini, gpt3, gtts, musixsearch, reasoner, transcribe, encrypt)
    ├── toolkit/
    │   ├── db/                  # Local JSON databases (users, cmd, links, badwords, preferences, etc.)
    │   ├── set/	        # Global config, prototypes, and locale files (en / id)
    │   └── *.js		# Uploaders, exif, role, and helper modules
    ├── index.js   		# Entry point 
    ├── package.json 
    └── Procfile  
  
  Prerequisites
  
  • Node.js (ES Modules enabled)                                                                                                                 
  • npm                                                                                                                                          
  • ffmpeg (required for media/sticker conversion via fluent-ffmpeg)                                                                             
  • PM2 (optional, installed by npm start for process management)                                                                                
                                                                                                                                                 
  Installation                                                                                                                                   
                                                                                                                                                 
  1. Clone the repository                                                                                                                        
    git clone https://github.com/syadsyaa/botmei.git                                                                                             
    cd botmei                                                                                                                                    
                                                                                                                                                 
  2. Install dependencies
    npm install
  
  3. Configure the bot
  Update the configuration inside toolkit/set/config.json (and review toolkit/set/global.js if needed).
  │ Keep any API keys or personal phone numbers out of public commits.
  

  Running the Bot
  
  Start using PM2 (default script in package.json):
  
    npm start
  
  Or run directly with Node.js:
  
    node index.js
  
  On first run, scan the QR code displayed in the terminal using WhatsApp Linked Devices to authenticate.
  
  Deployment
  
  A Procfile is included for platforms that support process files (e.g., PaaS deployments).
  
  Credits & License
  
  • Built on top of the ReimuBot base (package.json author: @Hzkun).
  • License: ISC (as declared in package.json).
