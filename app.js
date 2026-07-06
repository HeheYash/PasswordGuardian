// Password Guardian - Privacy-first password strength checker
// All processing is done client-side, no data is transmitted or stored

// Application data
const APP_DATA = {
  commonPasswords: [
    "password", "123456", "password123", "admin", "qwerty", "letmein", "welcome", "monkey", "1234567890", "abc123", "111111", "dragon", "master", "princess", "login", "solo", "qwertyuiop", "starwars", "654321", "trustno1", "superman", "batman", "football", "baseball", "welcome123", "ninja", "mustang", "access", "shadow", "jordan23", "passw0rd", "password1", "123123", "1234567", "12345678", "sunshine", "iloveyou", "purple", "charlie", "tigger", "cheese", "flower", "hello", "orange", "computer", "freedom", "thunder", "cookie", "coffee", "summer"
  ],
  securityTips: [
    "Use a unique password for every account to prevent credential stuffing attacks",
    "Consider using a password manager to generate and store complex passwords",
    "Enable two-factor authentication whenever possible for additional security",
    "Never share your passwords via email, text, or unsecured messaging",
    "Regularly update passwords for critical accounts like email and banking",
    "Use passphrases with random words for easier memorization and high security",
    "Avoid using personal information like birthdays or names in passwords",
    "Check for data breaches regularly to know if your credentials are compromised"
  ],
  characterSets: {
    lowercase: "abcdefghijklmnopqrstuvwxyz",
    uppercase: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
    numbers: "0123456789",
    special: "!@#$%^&*()_+-=[]{}|;:,.<>?"
  },
  strengthLevels: [
    {name: "Very Weak", min: 0, max: 25, color: "very-weak", description: "Easily cracked in seconds"},
    {name: "Weak", min: 25, max: 50, color: "weak", description: "Could be cracked in minutes to hours"},
    {name: "Fair", min: 50, max: 70, color: "fair", description: "May take days to months to crack"},
    {name: "Strong", min: 70, max: 85, color: "strong", description: "Would take years to centuries to crack"},
    {name: "Excellent", min: 85, max: 100, color: "excellent", description: "Practically uncrackable with current technology"}
  ],
  validationRules: [
    {id: "length", name: "At least 12 characters", description: "Longer passwords exponentially increase cracking time"},
    {id: "uppercase", name: "Contains uppercase letters", description: "Mixed case increases the character set size"},
    {id: "lowercase", name: "Contains lowercase letters", description: "Essential for a complete character set"},
    {id: "numbers", name: "Contains numbers", description: "Numeric characters add complexity"},
    {id: "special", name: "Contains special characters", description: "Symbols significantly increase password strength"},
    {id: "common", name: "Not a common password", description: "Avoid dictionary words and common patterns"},
    {id: "entropy", name: "High entropy (≥50 bits)", description: "Measures the randomness and unpredictability"}
  ]
};

// Application state
let currentTipIndex = 0;
let breachCheckTimeout = null;
let rateLimitRetryTimeout = null;
let apiRateLimit = {
  calls: 0,
  resetTime: Date.now() + 60000 // Reset every minute
};

// DOM elements
const elements = {};

// Initialize application
document.addEventListener('DOMContentLoaded', function() {
  console.log('Initializing Password Guardian...');
  initializeElements();
  initializeEventListeners();
  initializeValidationRules();
  initializeTheme();
  showRandomTip();
});

// Initialize DOM element references
function initializeElements() {
  elements.passwordInput = document.getElementById('password-input');
  elements.passwordToggle = document.getElementById('password-toggle');
  elements.strengthBar = document.getElementById('strength-bar');
  elements.strengthText = document.getElementById('strength-text');
  elements.strengthDescription = document.getElementById('strength-description');
  elements.entropyValue = document.getElementById('entropy-value');
  elements.validationRules = document.getElementById('validation-rules');
  elements.breachStatus = document.getElementById('breach-status');
  elements.tipText = document.getElementById('tip-text');
  elements.nextTipBtn = document.getElementById('next-tip');
  elements.demoHashBtn = document.getElementById('demo-hash');
  elements.hashOutput = document.getElementById('hash-output');
  elements.hashValue = document.getElementById('hash-value');
  elements.themeToggle = document.getElementById('theme-toggle');
  elements.entropyInfo = document.getElementById('entropy-info');
  elements.modal = document.getElementById('entropy-modal');
  elements.modalBackdrop = document.getElementById('modal-backdrop');
  elements.modalClose = document.getElementById('modal-close');
  
  // Verify elements are found
  console.log('Password input found:', !!elements.passwordInput);
  console.log('Strength bar found:', !!elements.strengthBar);
}

// Initialize event listeners
function initializeEventListeners() {
  // Password input events - using input event for real-time updates
  if (elements.passwordInput) {
    elements.passwordInput.addEventListener('input', handlePasswordChange);
    elements.passwordInput.addEventListener('keyup', handlePasswordChange);
    elements.passwordInput.addEventListener('paste', () => {
      setTimeout(() => handlePasswordChange(), 50);
    });
    console.log('Password input listeners added');
  }

  // Password visibility toggle
  if (elements.passwordToggle) {
    elements.passwordToggle.addEventListener('click', togglePasswordVisibility);
  }

  // Theme toggle
  if (elements.themeToggle) {
    elements.themeToggle.addEventListener('click', toggleTheme);
  }

  // Security tips
  if (elements.nextTipBtn) {
    elements.nextTipBtn.addEventListener('click', showNextTip);
  }

  // Hash demo
  if (elements.demoHashBtn) {
    elements.demoHashBtn.addEventListener('click', demonstrateHashing);
  }

  // Modal controls
  if (elements.entropyInfo) {
    elements.entropyInfo.addEventListener('click', showEntropyModal);
  }
  if (elements.modalClose) {
    elements.modalClose.addEventListener('click', hideEntropyModal);
  }
  if (elements.modalBackdrop) {
    elements.modalBackdrop.addEventListener('click', hideEntropyModal);
  }

  // Keyboard navigation for modal
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && elements.modal && !elements.modal.classList.contains('hidden')) {
      hideEntropyModal();
    }
  });
}

// Initialize validation rules UI
function initializeValidationRules() {
  const container = elements.validationRules;
  if (!container) return;
  
  container.innerHTML = '';

  APP_DATA.validationRules.forEach(rule => {
    const ruleElement = document.createElement('div');
    ruleElement.className = 'validation-rule';
    ruleElement.id = `rule-${rule.id}`;

    ruleElement.innerHTML = `
      <div class="rule-icon failed" id="icon-${rule.id}">❌</div>
      <div class="rule-content">
        <div class="rule-name">${rule.name}</div>
        <p class="rule-description">${rule.description}</p>
      </div>
    `;

    container.appendChild(ruleElement);
  });
  
  console.log('Validation rules initialized');
}

// Handle password input changes
function handlePasswordChange() {
  const password = elements.passwordInput ? elements.passwordInput.value : '';
  console.log('Password changed, length:', password.length);
  
  if (password === '') {
    resetPasswordAnalysis();
    return;
  }

  // Analyze password strength
  const analysis = analyzePassword(password);
  console.log('Password analysis:', analysis);
  
  // Update UI
  updateStrengthMeter(analysis);
  updateValidationRules(analysis);
  updateEntropyDisplay(analysis);
  updateDemoButton(password.length > 0);
  
  // Show contextual tip
  showContextualTip(analysis);
  
  // Check for breaches (debounced)
  scheduleBreachCheck(password);
}

// Analyze password strength and rules
function analyzePassword(password) {
  const analysis = {
    password: password,
    length: password.length,
    entropy: calculateEntropy(password),
    rules: {},
    score: 0
  };

  // Check each validation rule
  analysis.rules.length = password.length >= 12;
  analysis.rules.uppercase = /[A-Z]/.test(password);
  analysis.rules.lowercase = /[a-z]/.test(password);
  analysis.rules.numbers = /[0-9]/.test(password);
  analysis.rules.special = /[!@#$%^&*()_+\-=\[\]{}|;:,.<>?]/.test(password);
  analysis.rules.common = !isCommonPassword(password);
  analysis.rules.entropy = analysis.entropy >= 50;

  // Calculate overall score
  const passedRules = Object.values(analysis.rules).filter(Boolean).length;
  const ruleScore = (passedRules / APP_DATA.validationRules.length) * 70;
  
  // Bonus for length and entropy
  const lengthBonus = Math.min((password.length - 8) * 2, 15);
  const entropyBonus = Math.min((analysis.entropy - 40) / 2, 15);
  
  analysis.score = Math.max(0, Math.min(ruleScore + lengthBonus + entropyBonus, 100));

  return analysis;
}

// Calculate password entropy
function calculateEntropy(password) {
  if (!password) return 0;

  let charSetSize = 0;
  
  if (/[a-z]/.test(password)) charSetSize += 26;
  if (/[A-Z]/.test(password)) charSetSize += 26;
  if (/[0-9]/.test(password)) charSetSize += 10;
  if (/[!@#$%^&*()_+\-=\[\]{}|;:,.<>?]/.test(password)) charSetSize += 32;

  if (charSetSize === 0) return 0;

  // log2(charSetSize^length) computed directly to avoid overflow to
  // Infinity for long passwords (Math.pow(94, 256) already exceeds
  // Number.MAX_VALUE, which the input's 256-char maxlength permits)
  return password.length * Math.log2(charSetSize);
}

// Check if password is common
function isCommonPassword(password) {
  const lowerPassword = password.toLowerCase();
  return APP_DATA.commonPasswords.some(common => lowerPassword.includes(common));
}

// Update strength meter display
function updateStrengthMeter(analysis) {
  if (!elements.strengthBar || !elements.strengthText || !elements.strengthDescription) return;
  
  const level = getStrengthLevel(analysis.score);
  console.log('Updating strength meter:', level.name, analysis.score + '%');
  
  // Update progress bar
  elements.strengthBar.style.width = `${analysis.score}%`;
  elements.strengthBar.className = `strength-bar ${level.color}`;
  elements.strengthBar.setAttribute('aria-valuenow', Math.round(analysis.score));
  
  // Update text
  elements.strengthText.textContent = level.name;
  
  // Update description
  elements.strengthDescription.textContent = level.description;
}

// Get strength level based on score
function getStrengthLevel(score) {
  return APP_DATA.strengthLevels.find(level => 
    score >= level.min && score <= level.max
  ) || APP_DATA.strengthLevels[0];
}

// Update validation rules display
function updateValidationRules(analysis) {
  APP_DATA.validationRules.forEach(rule => {
    const ruleElement = document.getElementById(`rule-${rule.id}`);
    const iconElement = document.getElementById(`icon-${rule.id}`);
    
    if (!ruleElement || !iconElement) return;
    
    const passed = analysis.rules[rule.id];
    console.log(`Rule ${rule.id}: ${passed ? 'PASSED' : 'FAILED'}`);

    if (passed) {
      ruleElement.classList.add('passed');
      ruleElement.classList.remove('failed');
      iconElement.textContent = '✅';
      iconElement.classList.add('passed');
      iconElement.classList.remove('failed');
    } else {
      ruleElement.classList.add('failed');
      ruleElement.classList.remove('passed');
      iconElement.textContent = '❌';
      iconElement.classList.add('failed');
      iconElement.classList.remove('passed');
    }
  });
}

// Update entropy display
function updateEntropyDisplay(analysis) {
  if (!elements.entropyValue) return;
  
  const entropy = Math.round(analysis.entropy * 10) / 10;
  elements.entropyValue.textContent = `${entropy} bits`;
  
  // Color code based on entropy level
  let color = 'var(--color-text-secondary)';
  if (entropy >= 70) color = 'var(--color-success)';
  else if (entropy >= 50) color = 'var(--color-primary)';
  else if (entropy >= 40) color = 'var(--color-warning)';
  else color = 'var(--color-error)';
  
  elements.entropyValue.style.color = color;
}

// Schedule breach check with rate limiting
function scheduleBreachCheck(password) {
  // Clear existing timeout
  if (breachCheckTimeout) {
    clearTimeout(breachCheckTimeout);
  }
  if (rateLimitRetryTimeout) {
    clearTimeout(rateLimitRetryTimeout);
    rateLimitRetryTimeout = null;
  }

  // Nothing meaningful to check for an empty password — reset to the
  // initial state instead of queuing a pointless network request that
  // would otherwise burn one of the rate-limited API calls.
  if (!password) {
    showBreachStatus('checking', '🔍', 'Enter a password to check for breaches');
    return;
  }

  // Rate limiting check
  if (!canMakeApiCall()) {
    const secondsLeft = Math.max(1, Math.ceil((apiRateLimit.resetTime - Date.now()) / 1000));
    showBreachStatus('error', '⚠️', `Rate limit exceeded. Retrying automatically in ${secondsLeft}s...`);

    // Don't just drop this check — retry once the window resets, so the
    // password the user actually landed on still gets checked instead of
    // silently never being checked at all.
    rateLimitRetryTimeout = setTimeout(() => {
      scheduleBreachCheck(password);
    }, (secondsLeft * 1000) + 250);
    return;
  }

  // Show checking status
  showBreachStatus('checking', '🔍', 'Checking for data breaches...');

  // Schedule the actual check
  breachCheckTimeout = setTimeout(() => {
    checkHaveIBeenPwned(password);
  }, 1000);
}

// Check password against HaveIBeenPwned using k-anonymity
async function checkHaveIBeenPwned(password) {
  try {
    // Generate SHA-1 hash
    const hash = await sha1(password);
    const prefix = hash.substring(0, 5).toUpperCase();
    const suffix = hash.substring(5).toUpperCase();

    // Record API call for rate limiting
    recordApiCall();

    // Make request to HaveIBeenPwned
    const response = await fetch(`https://api.pwnedpasswords.com/range/${prefix}`, {
      method: 'GET',
      headers: {
        'Add-Padding': 'true'
      }
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.text();
    
    // Parse response and look for our suffix
    const lines = data.split('\n');
    const match = lines.find(line => line.startsWith(suffix));

    if (match) {
      const count = match.split(':')[1];
      showBreachStatus('found', '⚠️', `This password has appeared in <span class="breach-count">${parseInt(count).toLocaleString()}</span> data breaches`);
    } else {
      showBreachStatus('safe', '✅', 'This password has not been found in known data breaches');
    }

  } catch (error) {
    console.error('Breach check error:', error);
    showBreachStatus('error', '❌', 'Unable to check for breaches. Please try again later.');
  }
}

// Generate SHA-1 hash using Web Crypto API
async function sha1(message) {
  const msgBuffer = new TextEncoder().encode(message);
  const hashBuffer = await crypto.subtle.digest('SHA-1', msgBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

// Show breach check status
function showBreachStatus(type, icon, message) {
  if (!elements.breachStatus) return;
  
  elements.breachStatus.innerHTML = `
    <div class="breach-${type}">
      <span class="breach-icon">${icon}</span>
      <span>${message}</span>
    </div>
  `;
}

// Rate limiting for API calls
function canMakeApiCall() {
  const now = Date.now();
  
  if (now > apiRateLimit.resetTime) {
    apiRateLimit.calls = 0;
    apiRateLimit.resetTime = now + 60000;
  }
  
  return apiRateLimit.calls < 10;
}

function recordApiCall() {
  apiRateLimit.calls++;
}

// Show contextual security tip
function showContextualTip(analysis) {
  if (!elements.tipText) return;
  
  let tip = '';
  
  if (analysis.score < 25) {
    tip = "Start with a longer password - length is your first line of defense!";
  } else if (analysis.score < 50) {
    tip = "Good start! Try adding special characters and numbers for better security.";
  } else if (analysis.score < 70) {
    tip = "You're getting there! Make sure it's not a common password or pattern.";
  } else if (analysis.score < 85) {
    tip = "Strong password! Consider making it even longer for maximum security.";
  } else {
    tip = "Excellent! This password would take centuries to crack with current technology.";
  }
  
  elements.tipText.textContent = tip;
}

// Security tips functionality
function showRandomTip() {
  if (!elements.tipText) return;
  
  const randomIndex = Math.floor(Math.random() * APP_DATA.securityTips.length);
  currentTipIndex = randomIndex;
  elements.tipText.textContent = APP_DATA.securityTips[currentTipIndex];
}

function showNextTip() {
  if (!elements.tipText) return;
  
  currentTipIndex = (currentTipIndex + 1) % APP_DATA.securityTips.length;
  elements.tipText.textContent = APP_DATA.securityTips[currentTipIndex];
}

// Password hashing demonstration
function demonstrateHashing() {
  if (!elements.passwordInput || !elements.hashValue || !elements.hashOutput) return;
  
  const password = elements.passwordInput.value;
  if (!password) return;

  // Generate a fake but realistic-looking Argon2id hash
  const fakeHash = generateFakeArgon2Hash(password);
  
  elements.hashValue.textContent = fakeHash;
  elements.hashOutput.style.display = 'block';
  
  // Auto-hide after 10 seconds for security
  setTimeout(() => {
    if (elements.hashOutput) {
      elements.hashOutput.style.display = 'none';
    }
    if (elements.hashValue) {
      elements.hashValue.textContent = '';
    }
  }, 10000);
}

// Generate fake Argon2id hash for demonstration
function generateFakeArgon2Hash(password) {
  // This is a simulation for educational purposes only
  const salt = btoa(Math.random().toString()).substring(0, 16);
  const hash = btoa(password + salt + 'argon2id').substring(0, 43);
  return `$argon2id$v=19$m=65536,t=3,p=4$${salt}$${hash}`;
}

// Theme management
function initializeTheme() {
  try {
    const savedTheme = localStorage.getItem('password-guardian-theme');
    if (savedTheme) {
      applyTheme(savedTheme);
    } else {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      applyTheme(prefersDark ? 'dark' : 'light');
    }
  } catch (e) {
    // If localStorage is not available, fall back to system preference
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    applyTheme(prefersDark ? 'dark' : 'light');
  }
}

function toggleTheme() {
  const currentTheme = document.documentElement.getAttribute('data-color-scheme') || 'light';
  const newTheme = currentTheme === 'light' ? 'dark' : 'light';
  applyTheme(newTheme);
  
  try {
    localStorage.setItem('password-guardian-theme', newTheme);
  } catch (e) {
    // If localStorage is not available, just apply the theme
    console.log('Cannot save theme preference');
  }
}

function applyTheme(theme) {
  document.documentElement.setAttribute('data-color-scheme', theme);
  if (elements.themeToggle) {
    const themeIcon = elements.themeToggle.querySelector('.theme-icon');
    if (themeIcon) {
      themeIcon.textContent = theme === 'light' ? '🌙' : '☀️';
    }
  }
}

// Password visibility toggle
function togglePasswordVisibility() {
  if (!elements.passwordInput || !elements.passwordToggle) return;
  
  const input = elements.passwordInput;
  const icon = elements.passwordToggle.querySelector('.toggle-icon');
  
  if (input.type === 'password') {
    input.type = 'text';
    if (icon) icon.textContent = '🙈';
  } else {
    input.type = 'password';
    if (icon) icon.textContent = '👁️';
  }
}

// Modal controls
function showEntropyModal() {
  if (!elements.modal) return;
  
  elements.modal.classList.remove('hidden');
  if (elements.modalClose) {
    elements.modalClose.focus();
  }
}

function hideEntropyModal() {
  if (!elements.modal) return;
  
  elements.modal.classList.add('hidden');
  if (elements.entropyInfo) {
    elements.entropyInfo.focus();
  }
}

// Update demo button state
function updateDemoButton(hasPassword) {
  if (!elements.demoHashBtn) return;
  elements.demoHashBtn.disabled = !hasPassword;
}

// Reset password analysis
function resetPasswordAnalysis() {
  // Reset strength meter
  if (elements.strengthBar) {
    elements.strengthBar.style.width = '0%';
    elements.strengthBar.className = 'strength-bar';
  }
  if (elements.strengthText) {
    elements.strengthText.textContent = 'Enter a password';
  }
  if (elements.strengthDescription) {
    elements.strengthDescription.textContent = 'Start typing to see strength analysis';
  }
  
  // Reset entropy
  if (elements.entropyValue) {
    elements.entropyValue.textContent = '0 bits';
    elements.entropyValue.style.color = 'var(--color-text-secondary)';
  }
  
  // Reset validation rules
  APP_DATA.validationRules.forEach(rule => {
    const ruleElement = document.getElementById(`rule-${rule.id}`);
    const iconElement = document.getElementById(`icon-${rule.id}`);
    
    if (ruleElement && iconElement) {
      ruleElement.classList.remove('passed', 'failed');
      iconElement.textContent = '❌';
      iconElement.classList.remove('passed');
      iconElement.classList.add('failed');
    }
  });
  
  // Reset breach check
  showBreachStatus('checking', '🔍', 'Enter a password to check for breaches');
  
  // Reset demo button
  updateDemoButton(false);
  
  // Hide hash output
  if (elements.hashOutput) {
    elements.hashOutput.style.display = 'none';
  }
  
  // Show random tip
  showRandomTip();
}

// Clean up on page unload (security measure)
window.addEventListener('beforeunload', () => {
  // Clear sensitive data from memory
  if (elements.passwordInput) {
    elements.passwordInput.value = '';
  }
  if (elements.hashValue) {
    elements.hashValue.textContent = '';
  }
  
  // Clear any timeouts
  if (breachCheckTimeout) {
    clearTimeout(breachCheckTimeout);
  }
  if (rateLimitRetryTimeout) {
    clearTimeout(rateLimitRetryTimeout);
  }
});

// Export for testing (if needed)
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    analyzePassword,
    calculateEntropy,
    isCommonPassword,
    sha1
  };
}