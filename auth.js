// Authentication System
class AuthSystem {
  constructor() {
    this.currentUser = null;
    this.initializeAuth();
  }

  initializeAuth() {
    // Check if user is already logged in
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
      this.currentUser = JSON.parse(savedUser);
      this.showDashboard();
    }
  }

  // Login function
  async login(email, password, role) {
    try {
      showLoading(true);
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Check credentials against demo data
      const user = DataManager.getUser(email, role);
      
      if (!user || user.password !== password) {
        throw new Error('Invalid credentials');
      }

      // Set current user
      this.currentUser = user;
      localStorage.setItem('currentUser', JSON.stringify(user));
      
      showLoading(false);
      closeLoginModal();
      showSuccessMessage('Login successful!');
      
      // Show dashboard after short delay
      setTimeout(() => {
        this.showDashboard();
      }, 500);
      
      return user;
    } catch (error) {
      showLoading(false);
      this.showError(error.message);
      throw error;
    }
  }

  // Logout function
  logout() {
    this.currentUser = null;
    localStorage.removeItem('currentUser');
    this.showLandingPage();
    showSuccessMessage('Logged out successfully!');
  }

  // Show dashboard based on user role
  showDashboard() {
    document.getElementById('dashboard').style.display = 'flex';
    document.querySelector('.navbar').style.display = 'none';
    document.querySelector('.hero').style.display = 'none';
    document.querySelector('.features').style.display = 'none';
    document.querySelector('.about').style.display = 'none';
    document.querySelector('.contact').style.display = 'none';
    document.querySelector('.footer').style.display = 'none';
    
    // Initialize dashboard
    if (window.DashboardManager) {
      window.DashboardManager.initializeDashboard(this.currentUser);
    }
  }

  // Show landing page
  showLandingPage() {
    document.getElementById('dashboard').style.display = 'none';
    document.querySelector('.navbar').style.display = 'block';
    document.querySelector('.hero').style.display = 'flex';
    document.querySelector('.features').style.display = 'block';
    document.querySelector('.about').style.display = 'block';
    document.querySelector('.contact').style.display = 'block';
    document.querySelector('.footer').style.display = 'block';
  }

  // Show error message
  showError(message) {
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message';
    errorDiv.innerHTML = `
      <i class="fas fa-exclamation-circle"></i>
      <span>${message}</span>
    `;
    errorDiv.style.cssText = `
      position: fixed;
      top: 100px;
      right: 20px;
      background: #e53e3e;
      color: white;
      padding: 1rem 1.5rem;
      border-radius: 10px;
      box-shadow: 0 4px 6px rgba(0,0,0,0.1);
      z-index: 2000;
      display: flex;
      align-items: center;
      gap: 0.5rem;
      animation: slideInRight 0.3s ease;
    `;
    
    document.body.appendChild(errorDiv);
    
    setTimeout(() => {
      errorDiv.remove();
    }, 3000);
  }

  // Get current user
  getCurrentUser() {
    return this.currentUser;
  }

  // Check if user is authenticated
  isAuthenticated() {
    return this.currentUser !== null;
  }

  // Check user role
  hasRole(role) {
    return this.currentUser && this.currentUser.role === role;
  }
}

// Initialize auth system
const authSystem = new AuthSystem();

// Login modal functions
let currentSelectedRole = 'admin';

function openLoginModal(role = 'admin') {
  currentSelectedRole = role;
  document.getElementById('loginModal').style.display = 'block';
  selectRole(role);
}

function closeLoginModal() {
  document.getElementById('loginModal').style.display = 'none';
  document.getElementById('loginForm').reset();
}

function selectRole(role) {
  currentSelectedRole = role;
  
  // Update role buttons
  document.querySelectorAll('.role-btn').forEach(btn => {
    btn.classList.remove('active');
  });
  document.querySelector(`[data-role="${role}"]`).classList.add('active');
  
  // Update modal title
  const roleNames = {
    admin: 'Administrator',
    faculty: 'Faculty Member',
    student: 'Student',
    parent: 'Parent'
  };
  document.getElementById('modalTitle').textContent = `Login as ${roleNames[role]}`;
}

// Handle login form submission
async function handleLogin(event) {
  event.preventDefault();
  
  const email = document.getElementById('loginId').value;
  const password = document.getElementById('password').value;
  
  try {
    await authSystem.login(email, password, currentSelectedRole);
  } catch (error) {
    console.error('Login failed:', error);
  }
}

// Logout function
function logout() {
  authSystem.logout();
}

// Utility functions
function showLoading(show) {
  const spinner = document.getElementById('loadingSpinner');
  spinner.style.display = show ? 'flex' : 'none';
}

function showSuccessMessage(message) {
  const successDiv = document.getElementById('successMessage');
  document.getElementById('successText').textContent = message;
  successDiv.style.display = 'flex';
  
  setTimeout(() => {
    successDiv.style.display = 'none';
  }, 3000);
}

// Close modal when clicking outside
window.onclick = function(event) {
  const modal = document.getElementById('loginModal');
  if (event.target === modal) {
    closeLoginModal();
  }
}

// Export auth system for global use
window.authSystem = authSystem;