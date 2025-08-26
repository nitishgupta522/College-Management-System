// Main JavaScript Functions

// Navigation and UI functions
function toggleMobileMenu() {
  const navMenu = document.getElementById('navMenu');
  navMenu.classList.toggle('active');
}

function scrollToSection(sectionId) {
  document.getElementById(sectionId).scrollIntoView({
    behavior: 'smooth'
  });
}

function toggleSidebar() {
  const sidebar = document.querySelector('.dashboard-sidebar');
  sidebar.classList.toggle('active');
}

// Contact form submission
function submitContactForm(event) {
  event.preventDefault();
  showSuccessMessage('Thank you for your message! We will get back to you soon.');
  event.target.reset();
}

// Announcement functions
function createAnnouncement(event) {
  event.preventDefault();
  const form = event.target;
  const title = form.children[0].value;
  const content = form.children[1].value;
  const type = form.children[2].value;
  
  const announcement = {
    title,
    content,
    type,
    author: authSystem.getCurrentUser().name
  };
  
  DataManager.addAnnouncement(announcement);
  showSuccessMessage('Announcement published successfully!');
  
  // Refresh announcements view
  setTimeout(() => {
    dashboardManager.navigateTo('announcements');
  }, 1000);
}

// Attendance functions
function loadStudentsForAttendance() {
  const className = document.getElementById('attendanceClass').value;
  const date = document.getElementById('attendanceDate').value;
  const subject = document.getElementById('attendanceSubject').value;
  
  if (!className) {
    alert('Please select a class first');
    return;
  }
  
  const students = DataManager.getStudentsByClass(className);
  const existingAttendance = DataManager.getAttendance(date, className);
  
  const studentListHTML = `
    <div style="margin-top: 2rem;">
      <h4>Mark Attendance for ${className} - ${subject}</h4>
      <div style="background: white; padding: 1.5rem; border-radius: 10px; margin-top: 1rem;">
        ${students.map(student => {
          const existing = existingAttendance.find(a => a.studentId === student.id && a.subject === subject);
          const currentStatus = existing ? existing.status : 'present';
          
          return `
            <div style="display: flex; justify-content: space-between; align-items: center; padding: 1rem; border-bottom: 1px solid #e2e8f0;">
              <div>
                <strong>${student.name}</strong> (${student.rollNumber})
              </div>
              <div>
                <label style="margin-right: 1rem;">
                  <input type="radio" name="attendance_${student.id}" value="present" ${currentStatus === 'present' ? 'checked' : ''}> Present
                </label>
                <label>
                  <input type="radio" name="attendance_${student.id}" value="absent" ${currentStatus === 'absent' ? 'checked' : ''}> Absent
                </label>
              </div>
            </div>
          `;
        }).join('')}
        <div style="margin-top: 1.5rem; text-align: right;">
          <button type="button" onclick="saveAttendance()" class="btn btn-primary">Save Attendance</button>
        </div>
      </div>
    </div>
  `;
  
  document.getElementById('attendanceStudentList').innerHTML = studentListHTML;
}

function saveAttendance() {
  const className = document.getElementById('attendanceClass').value;
  const date = document.getElementById('attendanceDate').value;
  const subject = document.getElementById('attendanceSubject').value;
  
  const students = DataManager.getStudentsByClass(className);
  
  students.forEach(student => {
    const statusElements = document.querySelectorAll(`input[name="attendance_${student.id}"]:checked`);
    if (statusElements.length > 0) {
      const status = statusElements[0].value;
      
      const attendanceData = {
        studentId: student.id,
        studentName: student.name,
        class: className,
        date: date,
        status: status,
        subject: subject
      };
      
      DataManager.updateAttendance(attendanceData);
    }
  });
  
  showSuccessMessage('Attendance saved successfully!');
  document.getElementById('attendanceStudentList').innerHTML = '';
  document.getElementById('attendanceClass').value = '';
  document.getElementById('attendanceDate').value = new Date().toISOString().split('T')[0];
}

function filterAttendance() {
  const filterDate = document.getElementById('filterDate').value;
  const filterClass = document.getElementById('filterClass').value;
  
  // This would filter the attendance table
  // For demo purposes, we'll just show a message
  showSuccessMessage('Attendance filtered successfully!');
}

// Fee management functions
function markFeePaid(studentId) {
  const today = new Date().toISOString().split('T')[0];
  DataManager.updateFeePayment(studentId, 'paid', today);
  showSuccessMessage('Fee payment marked as paid!');
  
  // Refresh fees view
  setTimeout(() => {
    dashboardManager.navigateTo('fees');
  }, 1000);
}

function filterFees(status) {
  const tbody = document.getElementById('feesTableBody');
  const rows = tbody.querySelectorAll('tr');
  
  rows.forEach(row => {
    if (!status) {
      row.style.display = '';
    } else {
      const statusCell = row.querySelector('.status-badge');
      if (statusCell && statusCell.textContent.includes(status)) {
        row.style.display = '';
      } else {
        row.style.display = 'none';
      }
    }
  });
}

function viewFeeDetails(studentId) {
  const fees = DataManager.getFeesByStudent(studentId);
  alert(`Fee details for student ${studentId}: ${JSON.stringify(fees, null, 2)}`);
}

// Results management functions
function loadStudentsForResults() {
  const className = document.getElementById('resultClass').value;
  const subject = document.getElementById('resultSubject').value;
  const examType = document.getElementById('examType').value;
  const examDate = document.getElementById('examDate').value;
  const totalMarks = document.getElementById('totalMarks').value;
  
  if (!className || !subject || !examType || !examDate || !totalMarks) {
    alert('Please fill all fields first');
    return;
  }
  
  const students = DataManager.getStudentsByClass(className);
  
  const studentListHTML = `
    <div style="margin-top: 2rem;">
      <h4>Enter Results for ${className} - ${subject}</h4>
      <div style="background: white; padding: 1.5rem; border-radius: 10px; margin-top: 1rem;">
        ${students.map(student => `
          <div style="display: flex; justify-content: space-between; align-items: center; padding: 1rem; border-bottom: 1px solid #e2e8f0;">
            <div>
              <strong>${student.name}</strong> (${student.rollNumber})
            </div>
            <div style="display: flex; gap: 1rem; align-items: center;">
              <input type="number" id="marks_${student.id}" placeholder="Marks" min="0" max="${totalMarks}" style="width: 80px; padding: 5px; border: 1px solid #ccc; border-radius: 4px;">
              <span>/ ${totalMarks}</span>
              <select id="grade_${student.id}" style="padding: 5px; border: 1px solid #ccc; border-radius: 4px;">
                <option value="">Grade</option>
                <option value="A+">A+</option>
                <option value="A">A</option>
                <option value="A-">A-</option>
                <option value="B+">B+</option>
                <option value="B">B</option>
                <option value="B-">B-</option>
                <option value="C+">C+</option>
                <option value="C">C</option>
                <option value="C-">C-</option>
                <option value="D">D</option>
                <option value="F">F</option>
              </select>
            </div>
          </div>
        `).join('')}
        <div style="margin-top: 1.5rem; text-align: right;">
          <button type="button" onclick="saveResults()" class="btn btn-primary">Publish Results</button>
        </div>
      </div>
    </div>
  `;
  
  document.getElementById('resultsStudentList').innerHTML = studentListHTML;
}

function saveResults() {
  const className = document.getElementById('resultClass').value;
  const subject = document.getElementById('resultSubject').value;
  const examType = document.getElementById('examType').value;
  const examDate = document.getElementById('examDate').value;
  const totalMarks = parseInt(document.getElementById('totalMarks').value);
  
  const students = DataManager.getStudentsByClass(className);
  
  students.forEach(student => {
    const marks = document.getElementById(`marks_${student.id}`).value;
    const grade = document.getElementById(`grade_${student.id}`).value;
    
    if (marks && grade) {
      const resultData = {
        studentId: student.id,
        studentName: student.name,
        class: className,
        subject: subject,
        marks: parseInt(marks),
        totalMarks: totalMarks,
        grade: grade,
        examType: examType,
        examDate: examDate
      };
      
      DataManager.addResult(resultData);
    }
  });
  
  showSuccessMessage('Results published successfully!');
  document.getElementById('resultsStudentList').innerHTML = '';
  
  // Reset form
  document.getElementById('resultClass').value = '';
  document.getElementById('examType').value = '';
  document.getElementById('examDate').value = '';
  document.getElementById('totalMarks').value = '';
}

function filterResults(className) {
  const tbody = document.getElementById('resultsTableBody');
  if (!tbody) return;
  
  const rows = tbody.querySelectorAll('tr');
  
  rows.forEach(row => {
    if (!className) {
      row.style.display = '';
    } else {
      const classCell = row.children[1]; // Class column
      if (classCell && classCell.textContent.includes(className)) {
        row.style.display = '';
      } else {
        row.style.display = 'none';
      }
    }
  });
}

function filterResultsByExam(examType) {
  const tbody = document.getElementById('resultsTableBody');
  if (!tbody) return;
  
  const rows = tbody.querySelectorAll('tr');
  
  rows.forEach(row => {
    if (!examType) {
      row.style.display = '';
    } else {
      const examCell = row.children[5]; // Exam Type column
      if (examCell && examCell.textContent.includes(examType)) {
        row.style.display = '';
      } else {
        row.style.display = 'none';
      }
    }
  });
}

// Student management functions
function addNewStudent() {
  const studentData = prompt('Enter student data (Name, Class, Roll Number, Email, Phone) separated by commas:');
  if (studentData) {
    const [name, className, rollNumber, email, phone] = studentData.split(',').map(s => s.trim());
    
    if (name && className && rollNumber && email && phone) {
      const data = DataManager.getAllData();
      const newStudent = {
        id: `student${Date.now()}`,
        name,
        class: className,
        rollNumber,
        email,
        phone,
        parentId: `parent${Date.now()}`
      };
      
      data.students.push(newStudent);
      DataManager.saveData(data);
      
      showSuccessMessage('Student added successfully!');
      dashboardManager.navigateTo('students');
    } else {
      alert('Please provide all required information');
    }
  }
}

function viewStudentDetails(studentId) {
  const data = DataManager.getAllData();
  const student = data.students.find(s => s.id === studentId);
  if (student) {
    alert(`Student Details:\nName: ${student.name}\nClass: ${student.class}\nRoll Number: ${student.rollNumber}\nEmail: ${student.email}\nPhone: ${student.phone}`);
  }
}

function editStudent(studentId) {
  const data = DataManager.getAllData();
  const student = data.students.find(s => s.id === studentId);
  if (student) {
    const newData = prompt(`Edit student data (Name, Class, Roll Number, Email, Phone):`, 
      `${student.name}, ${student.class}, ${student.rollNumber}, ${student.email}, ${student.phone}`);
    
    if (newData) {
      const [name, className, rollNumber, email, phone] = newData.split(',').map(s => s.trim());
      
      student.name = name;
      student.class = className;
      student.rollNumber = rollNumber;
      student.email = email;
      student.phone = phone;
      
      DataManager.saveData(data);
      showSuccessMessage('Student updated successfully!');
      dashboardManager.navigateTo('students');
    }
  }
}

// Faculty management functions
function addNewFaculty() {
  const facultyData = prompt('Enter faculty data (Name, Subject, Email, Phone) separated by commas:');
  if (facultyData) {
    const [name, subject, email, phone] = facultyData.split(',').map(s => s.trim());
    
    if (name && subject && email && phone) {
      const data = DataManager.getAllData();
      const newFaculty = {
        id: `faculty${Date.now()}`,
        name,
        subject,
        email,
        phone,
        classes: []
      };
      
      data.faculty.push(newFaculty);
      DataManager.saveData(data);
      
      showSuccessMessage('Faculty added successfully!');
      dashboardManager.navigateTo('faculty');
    } else {
      alert('Please provide all required information');
    }
  }
}

function viewFacultyDetails(facultyId) {
  const data = DataManager.getAllData();
  const faculty = data.faculty.find(f => f.id === facultyId);
  if (faculty) {
    alert(`Faculty Details:\nName: ${faculty.name}\nSubject: ${faculty.subject}\nClasses: ${faculty.classes.join(', ')}\nEmail: ${faculty.email}\nPhone: ${faculty.phone}`);
  }
}

function editFaculty(facultyId) {
  const data = DataManager.getAllData();
  const faculty = data.faculty.find(f => f.id === facultyId);
  if (faculty) {
    const newData = prompt(`Edit faculty data (Name, Subject, Email, Phone):`, 
      `${faculty.name}, ${faculty.subject}, ${faculty.email}, ${faculty.phone}`);
    
    if (newData) {
      const [name, subject, email, phone] = newData.split(',').map(s => s.trim());
      
      faculty.name = name;
      faculty.subject = subject;
      faculty.email = email;
      faculty.phone = phone;
      
      DataManager.saveData(data);
      showSuccessMessage('Faculty updated successfully!');
      dashboardManager.navigateTo('faculty');
    }
  }
}

// Class management functions
function addClass() {
  const className = prompt('Enter class name:');
  if (className) {
    const data = DataManager.getAllData();
    const newClass = {
      id: className.toLowerCase().replace(/\s+/g, ''),
      name: className,
      students: 0,
      classTeacher: null
    };
    
    data.classes.push(newClass);
    DataManager.saveData(data);
    
    showSuccessMessage('Class added successfully!');
    dashboardManager.navigateTo('classes');
  }
}

function viewClass(classId) {
  const data = DataManager.getAllData();
  const classInfo = data.classes.find(c => c.id === classId);
  const students = data.students.filter(s => s.class === classId);
  
  if (classInfo) {
    alert(`Class Details:\nName: ${classInfo.name}\nStudents: ${students.length}\nClass Teacher: ${classInfo.classTeacher || 'Not assigned'}`);
  }
}

function editClass(classId) {
  const data = DataManager.getAllData();
  const classInfo = data.classes.find(c => c.id === classId);
  if (classInfo) {
    const newName = prompt('Enter new class name:', classInfo.name);
    if (newName) {
      classInfo.name = newName;
      DataManager.saveData(data);
      showSuccessMessage('Class updated successfully!');
      dashboardManager.navigateTo('classes');
    }
  }
}

// Student-specific functions
function payFee() {
  // Simulate payment process
  showSuccessMessage('Payment gateway would open here. This is a demo.');
}

function downloadReceipt() {
  showSuccessMessage('Receipt download started. This is a demo.');
}

// Parent-specific functions
function payChildFee(studentId) {
  const today = new Date().toISOString().split('T')[0];
  DataManager.updateFeePayment(studentId, 'paid', today);
  showSuccessMessage('Child fee payment successful!');
  
  setTimeout(() => {
    dashboardManager.navigateTo('child-fees');
  }, 1000);
}

function downloadChildReceipt(studentId) {
  showSuccessMessage(`Receipt for student ${studentId} download started. This is a demo.`);
}

function sendMessage(event) {
  event.preventDefault();
  showSuccessMessage('Message sent successfully!');
  event.target.reset();
}

// Faculty-specific functions
function takeAttendanceForClass(classId) {
  document.getElementById('attendanceClass').value = classId;
  dashboardManager.navigateTo('attendance');
}

function viewClassStudents(classId) {
  const data = DataManager.getAllData();
  const students = data.students.filter(s => s.class === classId);
  
  const studentsList = students.map(s => `${s.name} (${s.rollNumber})`).join('\n');
  alert(`Students in ${classId}:\n\n${studentsList}`);
}

// Utility functions
function formatDate(dateString) {
  return new Date(dateString).toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
}

function formatCurrency(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR'
  }).format(amount);
}

// Navigation smooth scrolling
document.addEventListener('DOMContentLoaded', function() {
  // Add smooth scrolling to navigation links
  document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', function(e) {
      const href = this.getAttribute('href');
      if (href.startsWith('#')) {
        e.preventDefault();
        const targetId = href.substring(1);
        const targetElement = document.getElementById(targetId);
        if (targetElement) {
          targetElement.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
          });
        }
      }
    });
  });

  // Update active navigation on scroll
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');

  function updateActiveNav() {
    let current = '';
    
    sections.forEach(section => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.clientHeight;
      if (window.pageYOffset >= (sectionTop - 200)) {
        current = section.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${current}`) {
        link.classList.add('active');
      }
    });
  }

  window.addEventListener('scroll', updateActiveNav);
  
  // Mobile menu close on link click
  document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      document.getElementById('navMenu').classList.remove('active');
    });
  });
});

// Initialize tooltips and other UI enhancements
function initializeUI() {
  // Add loading states to buttons
  document.querySelectorAll('button').forEach(button => {
    button.addEventListener('click', function() {
      if (this.type === 'submit') {
        const originalText = this.textContent;
        this.textContent = 'Loading...';
        this.disabled = true;
        
        setTimeout(() => {
          this.textContent = originalText;
          this.disabled = false;
        }, 2000);
      }
    });
  });
}

// Call initialization when DOM is loaded
document.addEventListener('DOMContentLoaded', initializeUI);

// Export functions for global use
window.dashboardFunctions = {
  addNewStudent,
  viewStudentDetails,
  editStudent,
  addNewFaculty,
  viewFacultyDetails,
  editFaculty,
  addClass,
  viewClass,
  editClass,
  loadStudentsForAttendance,
  saveAttendance,
  filterAttendance,
  markFeePaid,
  filterFees,
  viewFeeDetails,
  loadStudentsForResults,
  saveResults,
  filterResults,
  filterResultsByExam,
  payFee,
  downloadReceipt,
  payChildFee,
  downloadChildReceipt,
  sendMessage,
  takeAttendanceForClass,
  viewClassStudents,
  createAnnouncement
};