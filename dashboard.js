// Dashboard Management System
class DashboardManager {
  constructor() {
    this.currentUser = null;
    this.currentView = 'overview';
  }

  initializeDashboard(user) {
    this.currentUser = user;
    this.updateUserInfo();
    this.generateNavigation();
    this.showOverview();
  }

  updateUserInfo() {
    const userNameElement = document.getElementById('userName');
    const userRoleElement = document.getElementById('userRole');
    if (userNameElement) userNameElement.textContent = this.currentUser.name;
    if (userRoleElement) userRoleElement.textContent = this.currentUser.role;
  }

  generateNavigation() {
    const nav = document.getElementById('dashboardNav');
    if (!nav) return;
    
    nav.innerHTML = '';

    const navItems = this.getNavigationItems();
    
    navItems.forEach(item => {
      const navItem = document.createElement('div');
      navItem.className = 'nav-item';
      navItem.innerHTML = `
        <i class="${item.icon}"></i>
        <span>${item.label}</span>
      `;
      navItem.onclick = () => this.navigateTo(item.view);
      nav.appendChild(navItem);
    });

    // Set first item as active
    if (nav.firstChild) {
      nav.firstChild.classList.add('active');
    }
  }

  getNavigationItems() {
    const commonItems = [
      { view: 'overview', label: 'Overview', icon: 'fas fa-tachometer-alt' },
      { view: 'announcements', label: 'Announcements', icon: 'fas fa-bullhorn' }
    ];

    switch (this.currentUser.role) {
      case 'admin':
        return [
          ...commonItems,
          { view: 'students', label: 'Students', icon: 'fas fa-user-graduate' },
          { view: 'faculty', label: 'Faculty', icon: 'fas fa-chalkboard-teacher' },
          { view: 'attendance', label: 'Attendance', icon: 'fas fa-calendar-check' },
          { view: 'fees', label: 'Fee Management', icon: 'fas fa-credit-card' },
          { view: 'results', label: 'Results', icon: 'fas fa-chart-line' },
          { view: 'classes', label: 'Classes', icon: 'fas fa-school' }
        ];
      
      case 'faculty':
        return [
          ...commonItems,
          { view: 'my-classes', label: 'My Classes', icon: 'fas fa-users' },
          { view: 'attendance', label: 'Take Attendance', icon: 'fas fa-calendar-check' },
          { view: 'results', label: 'Publish Results', icon: 'fas fa-chart-line' },
          { view: 'students', label: 'My Students', icon: 'fas fa-user-graduate' }
        ];
      
      case 'student':
        return [
          ...commonItems,
          { view: 'my-attendance', label: 'My Attendance', icon: 'fas fa-calendar-check' },
          { view: 'my-results', label: 'My Results', icon: 'fas fa-chart-line' },
          { view: 'my-fees', label: 'Fee Status', icon: 'fas fa-credit-card' },
          { view: 'schedule', label: 'Schedule', icon: 'fas fa-calendar' }
        ];
      
      case 'parent':
        return [
          ...commonItems,
          { view: 'child-attendance', label: 'Child Attendance', icon: 'fas fa-calendar-check' },
          { view: 'child-results', label: 'Child Results', icon: 'fas fa-chart-line' },
          { view: 'child-fees', label: 'Fee Payments', icon: 'fas fa-credit-card' },
          { view: 'communications', label: 'Communications', icon: 'fas fa-comments' }
        ];
      
      default:
        return commonItems;
    }
  }

  navigateTo(view, event) {
    this.currentView = view;
    
    // Update active nav item
    document.querySelectorAll('.nav-item').forEach(item => {
      item.classList.remove('active');
    });
    
    if (event && event.currentTarget) {
      event.currentTarget.classList.add('active');
    }
    
    // Update dashboard title
    const titles = {
      overview: 'Dashboard Overview',
      announcements: 'Announcements',
      students: 'Student Management',
      faculty: 'Faculty Management',
      attendance: 'Attendance Management',
      fees: 'Fee Management',
      results: 'Results Management',
      classes: 'Class Management',
      'my-classes': 'My Classes',
      'my-attendance': 'My Attendance',
      'my-results': 'My Results',
      'my-fees': 'My Fees',
      schedule: 'Class Schedule',
      'child-attendance': 'Child Attendance',
      'child-results': 'Child Results',
      'child-fees': 'Fee Payments',
      communications: 'Communications'
    };
    
    const titleElement = document.getElementById('dashboardTitle');
    if (titleElement) {
      titleElement.textContent = titles[view] || 'Dashboard';
}
  }
}