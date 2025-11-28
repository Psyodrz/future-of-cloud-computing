import React from 'react'
import ReactDOM from 'react-dom/client'
import ThreeScene from './components/ThreeScene'
import './style.css'
import Lenis from 'lenis'

// Initialize Lenis
// Initialize Lenis
const lenis = new Lenis({
  autoRaf: true,
  duration: 0.8, // Snappier scroll
  easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  direction: 'vertical',
  gestureDirection: 'vertical',
  smooth: true,
  mouseMultiplier: 1,
  smoothTouch: true,
  touchMultiplier: 2,
});

// Listen for the scroll event and log the event data
lenis.on('scroll', (e) => {
  // console.log(e);
});


document.addEventListener('DOMContentLoaded', () => {
  // --- Three.js Scene (React Three Fiber) ---
  const threeContainer = document.getElementById('three-container');
  if (threeContainer) {
    ReactDOM.createRoot(threeContainer).render(
      <React.StrictMode>
        <ThreeScene />
      </React.StrictMode>
    );
  }

  // --- Theme Toggle ---
  const themeToggleBtn = document.getElementById('theme-toggle');
  
  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      window.toggleTheme();
    });
    
    // Keyboard accessibility for theme toggle
    themeToggleBtn.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        window.toggleTheme();
      }
    });
  }

  // --- Navigation & Smooth Scroll ---
  const navLinks = document.querySelectorAll('.nav-link');
  
  navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const targetId = link.getAttribute('href');
      const targetSection = document.querySelector(targetId);
      
      if (targetSection) {
        lenis.scrollTo(targetSection);
        history.pushState(null, null, targetId);
        
        // Update active state manually
        navLinks.forEach(l => l.classList.remove('active'));
        link.classList.add('active');
      }
    });
  });

  // ScrollSpy to update active link on scroll
  const sections = document.querySelectorAll('section');
  const observerOptions = {
    root: null,
    rootMargin: '-20% 0px -50% 0px',
    threshold: 0
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navLinks.forEach(link => {
          link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
        });
      }
    });
  }, observerOptions);

  sections.forEach(section => observer.observe(section));

  // --- Scroll Reveal Animation ---
  const revealElements = document.querySelectorAll('.reveal-on-scroll');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target); // Only animate once
      }
    });
  }, {
    root: null,
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  });

  revealElements.forEach(el => revealObserver.observe(el));

  // --- Modals ---
  const setupModal = (triggerId, modalId) => {
    const trigger = document.getElementById(triggerId);
    const overlay = document.getElementById(modalId);
    
    if (!trigger || !overlay) return;

    const closeBtn = overlay.querySelector('.close-modal');
    
    const openModal = () => {
      overlay.classList.remove('hidden');
      overlay.setAttribute('aria-hidden', 'false');
      // Focus trap could be implemented here
      const firstInput = overlay.querySelector('input, button');
      if (firstInput) firstInput.focus();
    };

    const closeModal = () => {
      overlay.classList.add('hidden');
      overlay.setAttribute('aria-hidden', 'true');
      trigger.focus();
    };

    trigger.addEventListener('click', openModal);
    
    if (closeBtn) {
      closeBtn.addEventListener('click', closeModal);
    }

    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closeModal();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !overlay.classList.contains('hidden')) {
        closeModal();
      }
    });
  };

  setupModal('btn-start-project', 'modal-overlay');


  // Handle Project Form Submit
  const projectForm = document.getElementById('project-form');
  if (projectForm) {
    projectForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const btn = projectForm.querySelector('button[type="submit"]');
      const originalText = btn.innerText;
      
      btn.innerText = 'Sending...';
      btn.disabled = true;
      
      // Simulate API call
      setTimeout(() => {
        btn.innerText = 'Sent!';
        setTimeout(() => {
          document.getElementById('modal-overlay').classList.add('hidden');
          btn.innerText = originalText;
          btn.disabled = false;
          projectForm.reset();
          showToast('Project request sent successfully!', 'success');
        }, 1000);
      }, 1500);
    });
  }



  // --- Toast Notification ---
  function showToast(message, type = 'info') {
    const toast = document.getElementById('toast');
    toast.innerText = message;
    toast.className = `toast ${type === 'error' ? 'bg-red-500' : 'bg-green-500'}`;
    toast.style.backgroundColor = type === 'error' ? '#ef4444' : '#10b981';
    toast.classList.remove('hidden');
    
    setTimeout(() => {
      toast.classList.add('hidden');
    }, 3000);
  }

  // --- Chart Controls ---
  const chartControls = document.querySelectorAll('.chart-controls .btn-sm');
  const bars = document.querySelectorAll('.bar');
  
  // Mock data
  const data = {
    spend: ['40%', '55%', '75%', '90%'],
    growth: ['15%', '22%', '18%', '25%']
  };

  chartControls.forEach(btn => {
    btn.addEventListener('click', () => {
      // Update active state
      chartControls.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      
      // Update chart data
      const dataset = btn.dataset.dataset;
      const values = data[dataset];
      
      if (values) {
        bars.forEach((bar, index) => {
          bar.style.height = values[index];
          // Optional: update color based on dataset
          if (dataset === 'growth') {
            bar.style.backgroundColor = '#10b981'; // Green for growth
          } else {
            bar.style.backgroundColor = 'var(--electric-blue)';
          }
        });
      }
    });
  });

  // --- 3D Card Flip Logic ---
  const initCardFlip = () => {
    const learnMoreBtns = document.querySelectorAll('.learn-more-btn');
    const backBtns = document.querySelectorAll('.btn-back');
    
    learnMoreBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation(); // Prevent card click if any
        const card = btn.closest('.project-card');
        if (card) card.classList.add('flipped');
      });
    });
    
    backBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const card = btn.closest('.project-card');
        if (card) card.classList.remove('flipped');
      });
    });
  };
  
  initCardFlip();

  // --- Holographic Status Animation ---
  const initHoloStatus = () => {
    const statusEl = document.querySelector('.holo-card .status');
    const dataSpans = document.querySelectorAll('.data-stream span');
    
    if (statusEl) {
      const statuses = ["Processing...", "Syncing...", "Uploading...", "Optimizing...", "Encrypting..."];
      let index = 0;
      setInterval(() => {
        index = (index + 1) % statuses.length;
        statusEl.innerText = statuses[index];
      }, 2000);
    }
    
    if (dataSpans.length > 0) {
      setInterval(() => {
        dataSpans.forEach(span => {
          let binary = "";
          for(let i=0; i<5; i++) binary += Math.random() > 0.5 ? "1" : "0";
          span.innerText = binary;
        });
      }, 100);
    }
  };
  
  initHoloStatus();

  // --- Share / Copy Link ---
  const shareBtn = document.getElementById('btn-share');
  if (shareBtn) {
    shareBtn.addEventListener('click', () => {
      navigator.clipboard.writeText(window.location.href).then(() => {
        showToast('Link copied to clipboard!', 'success');
      }).catch(() => {
        showToast('Failed to copy link', 'error');
      });
    });
  }

  // --- Cloud Simulator Logic ---
  const nodeInput = document.getElementById('node-count');
  const dataInput = document.getElementById('data-throughput');
  const aiToggles = document.querySelectorAll('.btn-toggle');
  
  const nodeVal = document.getElementById('node-count-val');
  const dataVal = document.getElementById('data-val');
  const costVal = document.getElementById('cost-val');
  const savingsVal = document.getElementById('savings-val');
  const efficiencyBar = document.getElementById('efficiency-bar');

  let aiLevel = 0;

  function updateSimulation() {
    const nodes = parseInt(nodeInput.value);
    const throughput = parseInt(dataInput.value);
    
    nodeVal.innerText = nodes;
    dataVal.innerText = throughput;

    // Base cost calculation (arbitrary formula)
    const baseCost = (nodes * 150) + (throughput * 50);
    
    // Savings calculation
    const savings = baseCost * aiLevel;
    const finalCost = baseCost - savings;

    costVal.innerText = `$${Math.round(finalCost).toLocaleString()}`;
    savingsVal.innerText = `$${Math.round(savings).toLocaleString()}`;
    
    // Efficiency score
    const efficiency = 40 + (aiLevel * 100); // Base 40% + up to 60% boost
    efficiencyBar.style.width = `${Math.min(efficiency, 100)}%`;
  }

  if (nodeInput && dataInput) {
    nodeInput.addEventListener('input', updateSimulation);
    dataInput.addEventListener('input', updateSimulation);
    
    aiToggles.forEach(btn => {
      btn.addEventListener('click', () => {
        aiToggles.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        aiLevel = parseFloat(btn.dataset.level);
        updateSimulation();
      });
    });

    updateSimulation(); // Init
  }

  // --- Live Terminal Feed ---
  const terminalOutput = document.getElementById('terminal-output');
  const messages = [
    "Initializing quantum uplink...",
    "Syncing edge nodes...",
    "Optimizing neural pathways...",
    "Allocating serverless containers...",
    "Encrypting data streams...",
    "Analysing traffic patterns...",
    "Deploying to region: us-east-1...",
    "Purging cache layers..."
  ];
  
  let msgIndex = 0;

  function addLog(text, type = 'info') {
    const div = document.createElement('div');
    div.className = 'line';
    const time = new Date().toLocaleTimeString('en-US', { hour12: false });
    div.innerHTML = `<span class="timestamp">[${time}]</span> <span class="${type}">${text}</span>`;
    terminalOutput.appendChild(div);
    terminalOutput.scrollTop = terminalOutput.scrollHeight;
    
    if (terminalOutput.children.length > 8) {
      terminalOutput.removeChild(terminalOutput.firstChild);
    }
  }

  // Initial System Check (Real Data)
  if (terminalOutput) {
    setTimeout(() => addLog("System boot sequence initiated...", "cmd"), 500);
    
    // 1. Detect Browser/OS
    setTimeout(() => {
        const platform = navigator.platform;
        const agent = navigator.userAgent;
        let os = "Unknown OS";
        if (agent.indexOf("Win") != -1) os = "Windows";
        if (agent.indexOf("Mac") != -1) os = "MacOS";
        if (agent.indexOf("Linux") != -1) os = "Linux";
        if (agent.indexOf("Android") != -1) os = "Android";
        if (agent.indexOf("like Mac") != -1) os = "iOS";
        
        addLog(`Detected Host: ${os} (${platform})`, "success");
    }, 1500);

    // 2. Detect Cores/Memory
    setTimeout(() => {
        const cores = navigator.hardwareConcurrency || "Unknown";
        const memory = navigator.deviceMemory || "Unknown";
        addLog(`Hardware: ${cores} Cores, ~${memory}GB RAM`, "info");
    }, 2500);

    // 3. Connection Info
    setTimeout(() => {
        const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
        if (conn) {
            addLog(`Network: ${conn.effectiveType.toUpperCase()} (${conn.downlink} Mbps)`, "warn");
        } else {
            addLog("Network: Standard Uplink", "warn");
        }
    }, 3500);

    // 4. Screen Resolution
    setTimeout(() => {
        addLog(`Viewport: ${window.innerWidth}x${window.innerHeight}px`, "cmd");
    }, 4500);

    // Continuous Loop
    setInterval(() => {
      addLog(messages[msgIndex], 'cmd');
      msgIndex = (msgIndex + 1) % messages.length;
    }, 4000);
  }

});

// --- Sidebar Logic ---
const sidebar = document.getElementById('sidebar');
const sidebarOverlay = document.getElementById('sidebar-overlay');
const openSidebarBtn = document.getElementById('mobile-menu-btn');
const closeSidebarBtn = document.getElementById('close-sidebar');
const sidebarLinks = document.querySelectorAll('.sidebar-link');

function toggleSidebar(show) {
  if (show) {
    sidebar.classList.add('open');
    sidebarOverlay.classList.remove('hidden');
  } else {
    sidebar.classList.remove('open');
    sidebarOverlay.classList.add('hidden');
  }
}

if (openSidebarBtn) openSidebarBtn.addEventListener('click', () => toggleSidebar(true));
if (closeSidebarBtn) closeSidebarBtn.addEventListener('click', () => toggleSidebar(false));
if (sidebarOverlay) sidebarOverlay.addEventListener('click', () => toggleSidebar(false));

sidebarLinks.forEach(link => {
  link.addEventListener('click', (e) => {
    // e.preventDefault(); // Let default anchor work for now or handle with lenis
    toggleSidebar(false);
    // If using Lenis, we might need to manually scroll if href is #id
    const targetId = link.getAttribute('href');
    if (targetId.startsWith('#')) {
       // e.preventDefault(); // Uncomment if we want to handle scroll manually
       // const targetSection = document.querySelector(targetId);
       // if (targetSection) lenis.scrollTo(targetSection);
    }
  });
});


// --- Quiz Logic ---
import { questions as allQuestions } from './quiz-data.js';

let currentQuestions = [];
let currentQuestionIndex = 0;
let score = 0;

const startQuizBtn = document.getElementById('start-quiz-btn');
const quizStartDiv = document.getElementById('quiz-start');
const quizQuestionsDiv = document.getElementById('quiz-questions');
const quizResultDiv = document.getElementById('quiz-result');
const questionText = document.getElementById('question-text');
const optionsContainer = document.getElementById('options-container');
const progressBar = document.getElementById('quiz-progress-bar');
const restartQuizBtn = document.getElementById('restart-quiz-btn');

// Shuffle function (Fisher-Yates)
function shuffleArray(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

if (startQuizBtn) {
  startQuizBtn.addEventListener('click', () => {
    // Select 10 random questions
    const shuffled = shuffleArray([...allQuestions]);
    currentQuestions = shuffled.slice(0, 10);
    currentQuestionIndex = 0;
    score = 0;

    quizStartDiv.classList.add('hidden');
    quizQuestionsDiv.classList.remove('hidden');
    loadQuestion();
  });
}

if (restartQuizBtn) {
  restartQuizBtn.addEventListener('click', () => {
    quizResultDiv.classList.add('hidden');
    quizStartDiv.classList.remove('hidden');
  });
}

function loadQuestion() {
  const q = currentQuestions[currentQuestionIndex];
  questionText.innerText = `${currentQuestionIndex + 1}. ${q.question}`;
  optionsContainer.innerHTML = '';

  q.options.forEach((opt, index) => {
    const btn = document.createElement('button');
    btn.className = 'option-btn';
    btn.innerText = opt;
    btn.addEventListener('click', () => handleAnswer(index));
    optionsContainer.appendChild(btn);
  });

  const progress = ((currentQuestionIndex) / currentQuestions.length) * 100;
  progressBar.style.width = `${progress}%`;
}

function handleAnswer(selectedIndex) {
  const q = currentQuestions[currentQuestionIndex];
  const buttons = optionsContainer.querySelectorAll('.option-btn');
  
  // Disable all buttons
  buttons.forEach(btn => btn.disabled = true);

  if (selectedIndex === q.correct) {
    score++;
    buttons[selectedIndex].classList.add('correct');
    buttons[selectedIndex].style.borderColor = '#10b981';
    buttons[selectedIndex].style.background = 'rgba(16, 185, 129, 0.1)';
  } else {
    buttons[selectedIndex].classList.add('wrong');
    buttons[selectedIndex].style.borderColor = '#ef4444';
    buttons[selectedIndex].style.background = 'rgba(239, 68, 68, 0.1)';
    
    // Show correct answer
    buttons[q.correct].style.borderColor = '#10b981';
    buttons[q.correct].style.background = 'rgba(16, 185, 129, 0.1)';
  }

  // Wait a bit then go to next
  setTimeout(() => {
    currentQuestionIndex++;
    if (currentQuestionIndex < currentQuestions.length) {
      loadQuestion();
    } else {
      showResult();
    }
  }, 1500);
}

function showResult() {
  quizQuestionsDiv.classList.add('hidden');
  quizResultDiv.classList.remove('hidden');
  
  const percentage = (score / currentQuestions.length) * 100;
  let title = "Novice";
  let desc = "Keep learning! The cloud is vast.";
  
  if (percentage >= 100) {
    title = "Cloud God";
    desc = "You are one with the machine. Incredible!";
  } else if (percentage >= 80) {
    title = "Architect";
    desc = "You have a deep understanding of the cloud.";
  } else if (percentage >= 60) {
    title = "Developer";
    desc = "Solid knowledge base. You're on your way.";
  } else if (percentage >= 40) {
    title = "Enthusiast";
    desc = "Good start, but there's more to explore.";
  }

  document.getElementById('persona-result').innerText = `${title} (${score}/${currentQuestions.length})`;
  document.getElementById('persona-desc').innerText = desc;
  progressBar.style.width = '100%';
}


// --- Resource Modal Logic ---
const resourceData = {
  "cloud-strategy": {
    title: "State of Cloud Strategy 2025",
    content: `
      <h3>Executive Summary</h3>
      <p>The cloud landscape is shifting from simple migration to strategic innovation. Organizations are now prioritizing <strong>business value</strong> over pure cost savings.</p>
      
      <h4>Key Trends</h4>
      <ul>
        <li><strong>Hybrid Multi-Cloud:</strong> 85% of enterprises are adopting a multi-cloud strategy to avoid vendor lock-in and optimize performance.</li>
        <li><strong>Industry Cloud Platforms:</strong> Specialized clouds for healthcare, finance, and manufacturing are gaining traction.</li>
        <li><strong>Sustainability:</strong> Green cloud computing is becoming a top priority, with a focus on carbon-aware scheduling.</li>
      </ul>

      <h4>Strategic Recommendations</h4>
      <p>Focus on building a "Cloud Center of Excellence" (CCoE) to govern and guide cloud adoption across the organization. Invest in FinOps to manage and optimize cloud spend effectively.</p>
    `
  },
  "serverless": {
    title: "Serverless Architecture Patterns",
    content: `
      <h3>Core Patterns</h3>
      <p>Serverless architectures allow you to build and run applications without thinking about servers. Here are the most effective patterns:</p>
      
      <h4>1. The API Gateway Pattern</h4>
      <p>Use an API Gateway as the single entry point for all clients. It routes requests to appropriate Lambda functions, handles authorization, and manages traffic throttling.</p>
      
      <h4>2. The Fan-Out Pattern</h4>
      <p>Trigger multiple functions concurrently from a single event. For example, when a user uploads an image to S3, trigger one function to generate a thumbnail, another to analyze metadata, and a third to update the database.</p>
      
      <h4>3. The Queue-Based Load Leveling</h4>
      <p>Use a queue (like SQS) to decouple heavy workloads. This prevents your downstream services from being overwhelmed by a sudden spike in traffic.</p>
    `
  },
  "edge-ai": {
    title: "Edge AI Computing Guide",
    content: `
      <h3>Why Edge AI?</h3>
      <p>Processing data locally on the device (the "edge") reduces latency, saves bandwidth, and improves privacy.</p>
      
      <h4>Use Cases</h4>
      <ul>
        <li><strong>Smart Cameras:</strong> Real-time object detection for security and retail analytics without sending video to the cloud.</li>
        <li><strong>Industrial IoT:</strong> Predictive maintenance on factory machines by analyzing vibration and temperature data locally.</li>
        <li><strong>Autonomous Vehicles:</strong> Split-second decision making required for self-driving cars.</li>
      </ul>

      <h4>Hardware Accelerators</h4>
      <p>Specialized chips like NVIDIA Jetson, Google Coral, and Apple Neural Engine are making it possible to run complex models on small, low-power devices.</p>
    `
  },
  "zero-trust": {
    title: "Zero Trust Security Framework",
    content: `
      <h3>Never Trust, Always Verify</h3>
      <p>Zero Trust is a security model that assumes no user or device is trustworthy, even if they are inside the corporate network.</p>
      
      <h4>Three Pillars</h4>
      <ol>
        <li><strong>Verify Explicitly:</strong> Always authenticate and authorize based on all available data points (identity, location, device health).</li>
        <li><strong>Use Least Privilege Access:</strong> Limit user access with Just-In-Time and Just-Enough-Access (JIT/JEA) policies.</li>
        <li><strong>Assume Breach:</strong> Minimize blast radius and segment access. Verify end-to-end encryption and use analytics to get visibility.</li>
      </ol>

      <h4>Implementation Steps</h4>
      <p>Start by identifying your sensitive data (the "protect surface"), map the transaction flows, and then build a Zero Trust architecture around it.</p>
    `
  }
};

const resourceModalOverlay = document.getElementById('resource-modal-overlay');
const resourceModalTitle = document.getElementById('resource-modal-title');
const resourceModalBody = document.getElementById('resource-modal-body');
const resourceCards = document.querySelectorAll('.resource-card');

if (resourceModalOverlay) {
  // Close modal logic
  const closeBtns = resourceModalOverlay.querySelectorAll('.close-modal');
  closeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      resourceModalOverlay.classList.add('hidden');
    });
  });

  resourceModalOverlay.addEventListener('click', (e) => {
    if (e.target === resourceModalOverlay) {
      resourceModalOverlay.classList.add('hidden');
    }
  });

  // Open modal logic
  resourceCards.forEach(card => {
    card.addEventListener('click', () => {
      const resourceId = card.getAttribute('data-resource');
      const data = resourceData[resourceId];
      
      if (data) {
        resourceModalTitle.innerText = data.title;
        resourceModalBody.innerHTML = data.content;
        resourceModalOverlay.classList.remove('hidden');
      }
    });
  });
}
