import { PortfolioData } from '../types/portfolio';

// Content is the same as before the redesign. Only the shape changed
// (skill levels removed, experience highlights split into graph nodes).
export const portfolioData: PortfolioData = {
  personal: {
    name: 'Syed Usama',
    initials: 'SU',
    role: 'ServiceNow Developer',
    tagline: 'ServiceNow developer who maps systems and writes ciphers.',
    intro:
      'Computer Science Engineer with 1 year of hands-on enterprise experience as a ServiceNow Developer at Cynosure Technologies. Specialized in CMDB architecture, Common Service Data Model (CSDM), ITOM workflows, and modern web application engineering.',
    location: 'Hyderabad, Telangana, India',
    email: 'usama1k999@gmail.com',
    githubUsername: 'Usama1k99',
    company: 'Cynosure Technologies',
    resumePdfPath: '/Syed_Usama_CV.pdf',
  },

  experience: [
    {
      company: 'Cynosure Technologies',
      role: 'ServiceNow Developer',
      location: 'Hyderabad, India',
      period: '2025 – present',
      summary: 'Spearheading enterprise ServiceNow implementations with a focus on CMDB health, data architecture, and workflow automation.',
      nodes: [
        {
          id: 'cmdb',
          label: 'CMDB and CSDM 4.0',
          detail: 'Architected and maintained enterprise CMDB aligned with the ServiceNow Common Service Data Model (CSDM 4.0) framework.',
          stack: ['CMDB & CSDM 4.0 Architecture'],
        },
        {
          id: 'ire',
          label: 'IRE rules',
          detail: 'Configured Identification and Reconciliation Engine (IRE) rules to eliminate duplicates and maintain CI data integrity.',
          stack: ['IRE & Data Foundations'],
        },
        {
          id: 'flows',
          label: 'Flows and scripting',
          detail: 'Engineered automated workflows, Flow Designer actions, Business Rules, Client Scripts, and Script Includes.',
          stack: ['Flow Designer & Workflow Studio', 'ServiceNow Scripting (Client & Server)', 'JavaScript (ES6+)'],
        },
        {
          id: 'rest',
          label: 'REST integrations',
          detail: 'Constructed REST integrations connecting ServiceNow with enterprise monitoring and infrastructure systems.',
          stack: ['REST API Integration', 'JavaScript (ES6+)'],
        },
      ],
    },
  ],

  certifications: [
    {
      code: 'CIS-DF',
      fullName: 'Certified Implementation Specialist: Data Foundations (CMDB & CSDM)',
      issuer: 'ServiceNow',
      status: 'Active',
      covers: [
        'CMDB Health & Architecture',
        'Common Service Data Model (CSDM 4.0)',
        'Identification & Reconciliation Engine (IRE)',
        'Data Governance & Lifecycle Management',
      ],
    },
  ],

  education: [
    {
      degree: 'Bachelor of Technology (B.Tech)',
      field: 'Computer Science & Engineering',
      institution: 'Shadan College of Engineering and Technology',
      location: 'Hyderabad, Telangana',
      completionYear: 2025,
      note: 'Completed engineering degree curriculum in 2025 covering Data Structures, Algorithms, Networks, and Systems.',
    },
  ],

  stack: [
    {
      group: 'Enterprise ServiceNow',
      items: [
        'CMDB & CSDM 4.0 Architecture',
        'ServiceNow Scripting (Client & Server)',
        'Flow Designer & Workflow Studio',
        'IRE & Data Foundations',
        'REST API Integration',
      ],
    },
    { group: 'Frontend and web', items: ['HTML5', 'CSS3', 'JavaScript (ES6+)', 'Bootstrap', 'Tailwind CSS'] },
    { group: 'Backend and systems', items: ['Python', 'Django', 'Node.js & Express', 'C++', 'MongoDB', 'Git'] },
    { group: 'Libraries', items: ['NumPy', 'PyQt6', 'Cryptography'] },
  ],

  projects: [
    {
      id: 'enigmatrix',
      title: 'Enigmatrix',
      short: 'High-performance encryption engine',
      kind: 'Desktop app',
      description:
        'Custom high-performance desktop file encryption tool featuring 1024×1024 subkey matrix generation, PRNG-driven permutations, multi-threaded CPU parallel execution, and optional RSA key wrapping.',
      details: [
        'Multi-stage deterministic key expansion generating 1024×1024 subkey matrices via SHA-256 and BLAKE2b.',
        'Block-level cryptographic transformations combining XOR operations, PRNG matrix permutations, and modular arithmetic.',
        'Parallel CPU core distribution via multithreading for maximum throughput and hardware benchmarking.',
        'Dual interface architecture: modern PyQt6 desktop GUI with embedded interactive terminal CLI.',
      ],
      githubUrl: 'https://github.com/Usama1k99/Enigmatrix',
      featured: true,
      stack: ['Python', 'PyQt6', 'NumPy', 'Cryptography'],
    },
    {
      id: 'encryptify',
      title: 'Encryptify',
      short: 'Cryptographic suite (encsite)',
      kind: 'Web app',
      description:
        'Full-stack cryptographic web platform and core algorithm suite integrating custom block ciphers, image pixel scrambling, steganography, and multi-cipher text encryption.',
      details: [
        '1MB Enigmatrix block cipher utilizing 1024×1024 NumPy uint8 matrix permutations, multi-round XOR masks, and reversible modular arithmetic.',
        'Image Encryptor engine with deterministic 32-bit PRNG seed derivation for reversible cryptographic pixel scrambling.',
        'Steganography engine (Steganos) embedding encrypted payloads into RGB image channels with signature headers.',
        'Python & Django web architecture with modular REST endpoints and interactive cipher playgrounds.',
      ],
      githubUrl: 'https://github.com/Usama1k99/Encryptify',
      stack: ['Python', 'Django', 'NumPy', 'Cryptography'],
    },
    {
      id: 'darkpad',
      title: 'DarkPad',
      short: 'Minimalist editor',
      kind: 'Desktop app',
      description:
        'Distraction-free dark mode text editor tailored for developers and technical writers, with local auto-save, regex multi-pattern search, and zero latency.',
      details: [
        'Instant keystroke rendering with custom virtualized buffer management.',
        'Air-gapped local storage with automatic periodic state snapshots.',
        'Engineered with dark slate UI avoiding visual fatigue during late-night coding sessions.',
      ],
      githubUrl: 'https://github.com/Usama1k99/DarkPad',
      stack: ['Python', 'PyQt6'],
    },
    {
      id: 'encryptor',
      title: 'Encryptor',
      short: 'Desktop security tool',
      kind: 'Desktop app',
      description: 'Cryptographic desktop application implementing an expanded polyalphabetic substitution algorithm over an extended ASCII domain.',
      details: [
        'Extended character mapping beyond standard 26 alphabets to full ASCII character range.',
        'Custom key matrix generation with reversible transformation passes.',
        'Native desktop GUI built for cross-platform file and text encryption.',
      ],
      githubUrl: 'https://github.com/Usama1k99/Encryptor',
      stack: ['Python', 'Cryptography'],
    },
    {
      id: 'password-manager',
      title: 'Offline Password Manager',
      short: 'Local credential vault',
      kind: 'Desktop app',
      description: 'Local, air-gapped credential vault utilizing automated cryptographic key derivation and zero-cloud encrypted local storage.',
      details: [
        'Zero external network dependencies ensuring complete privacy and isolation from cloud leaks.',
        'Automated cryptographic salt and key generation flow.',
        'Encrypted local database with secure master key authentication.',
      ],
      githubUrl: 'https://github.com/Usama1k99/Offline-Password-Manager',
      stack: ['Python', 'Cryptography'],
    },
    {
      id: 'discord-bot',
      title: 'Discord Bot',
      short: 'Automation engine',
      kind: 'Bot',
      description: 'Multi-functional asynchronous community automation bot backed by MongoDB for persistent state management and command telemetry.',
      details: [
        'Asynchronous event loop handling concurrent user interactions across servers.',
        'MongoDB persistent document store for configuration, moderation logs, and user state.',
        'Modular command handler architecture designed for horizontal feature expansion.',
      ],
      githubUrl: 'https://github.com/Usama1k99/Discord-Bot-using-py',
      stack: ['Python', 'MongoDB'],
    },
    {
      id: 'ciphers',
      title: 'Ciphers & 2-Layered Decipher',
      short: 'C++ engine',
      kind: 'CLI',
      description: 'High-performance console application executing multi-pass polyalphabetic cipher routines with low memory overhead.',
      details: [
        'Dual-pass algorithmic transformation with variable offset key vectors.',
        'Optimized C++ memory allocation and direct pointer character buffer operations.',
        'Comprehensive CLI interface with automated encoding and decoding verification.',
      ],
      githubUrl: 'https://github.com/Usama1k99/Cipher-Decipher-using-Cpp',
      stack: ['C++', 'Cryptography'],
    },
  ],

  socials: [
    { platform: 'GitHub', url: 'https://github.com/Usama1k99', handle: 'Usama1k99' },
    { platform: 'LinkedIn', url: 'https://www.linkedin.com/in/syed-usama-190697228/', handle: 'Syed Usama', disabled: true },
    { platform: 'Email', url: 'mailto:usama1k999@gmail.com', handle: 'usama1k999@gmail.com' },
  ],
};
