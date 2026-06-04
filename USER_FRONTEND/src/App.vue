<template>
  <div id="app" class="container">
    <header class="app-header">
      <h1>User Ticket System (Vue 2 Skeleton)</h1>
      <div v-if="token" class="user-profile">
        <span>Logged in as: <strong>{{ currentUser.email }}</strong> ({{ currentUser.role }})</span>
        <button @click="logout" class="btn btn-danger">Logout</button>
      </div>
    </header>

    <!-- NOT LOGGED IN SECTION -->
    <div v-if="!token" class="auth-container">
      <div class="auth-tabs">
        <button 
          :class="['auth-tab', { active: authTab === 'login' }]" 
          @click="authTab = 'login'"
        >
          Login
        </button>
        <button 
          :class="['auth-tab', { active: authTab === 'register' }]" 
          @click="authTab = 'register'"
        >
          Register
        </button>
      </div>

      <!-- Login Form -->
      <div v-if="authTab === 'login'" class="card">
        <h2>Login</h2>
        <form @submit.prevent="handleLogin">
          <div class="form-group">
            <label for="login-email">Email:</label>
            <input 
              type="email" 
              id="login-email" 
              v-model="loginForm.email" 
              required 
              placeholder="Enter your email"
            />
          </div>
          <div class="form-group">
            <label for="login-password">Password:</label>
            <input 
              type="password" 
              id="login-password" 
              v-model="loginForm.password" 
              required 
              placeholder="Enter your password"
            />
          </div>
          <button type="submit" class="btn btn-primary" :disabled="loading">
            {{ loading ? 'Logging in...' : 'Login' }}
          </button>
        </form>
      </div>

      <!-- Register Form -->
      <div v-if="authTab === 'register'" class="card">
        <h2>Register New Account</h2>
        <form @submit.prevent="handleRegister">
          <div class="form-group">
            <label for="reg-firstname">First Name:</label>
            <input 
              type="text" 
              id="reg-firstname" 
              v-model="registerForm.firstName" 
              required 
              placeholder="First name"
            />
          </div>
          <div class="form-group">
            <label for="reg-lastname">Last Name:</label>
            <input 
              type="text" 
              id="reg-lastname" 
              v-model="registerForm.lastName" 
              required 
              placeholder="Last name"
            />
          </div>
          <div class="form-group">
            <label for="reg-email">Email:</label>
            <input 
              type="email" 
              id="reg-email" 
              v-model="registerForm.email" 
              required 
              placeholder="Email address"
            />
          </div>
          <div class="form-group">
            <label for="reg-phone">Phone Number (Optional):</label>
            <input 
              type="text" 
              id="reg-phone" 
              v-model="registerForm.phoneNumber" 
              placeholder="Phone number"
              maxlength="10"
            />
          </div>
          <div class="form-group">
            <label for="reg-password">Password (min 8 characters):</label>
            <input 
              type="password" 
              id="reg-password" 
              v-model="registerForm.password" 
              required 
              minlength="8" 
              placeholder="Password"
            />
          </div>
          <button type="submit" class="btn btn-primary" :disabled="loading">
            {{ loading ? 'Registering...' : 'Register' }}
          </button>
        </form>
      </div>
      
      <p v-if="errorMessage" class="error-msg">{{ errorMessage }}</p>
      <p v-if="successMessage" class="success-msg">{{ successMessage }}</p>
    </div>

    <!-- LOGGED IN SECTION -->
    <div v-else class="main-content">
      <!-- Back to List button if viewing ticket details -->
      <div v-if="activeView === 'detail'" class="navigation-bar">
        <button @click="backToList" class="btn btn-secondary">&larr; Back to Ticket List</button>
      </div>

      <!-- Navigation tabs for main view -->
      <div v-else class="main-tabs">
        <button 
          :class="['tab-button', { active: activeView === 'list' }]" 
          @click="activeView = 'list'"
        >
          My Tickets
        </button>
        <button 
          :class="['tab-button', { active: activeView === 'create' }]" 
          @click="openCreateForm"
        >
          Submit New Ticket
        </button>
        <button 
          :class="['tab-button', { active: activeView === 'search' }]" 
          @click="activeView = 'search'"
        >
          Search Ticket by Code
        </button>
      </div>

      <p v-if="errorMessage" class="error-msg">{{ errorMessage }}</p>
      <p v-if="successMessage" class="success-msg">{{ successMessage }}</p>

      <!-- VIEW: TICKET LIST -->
      <div v-if="activeView === 'list'" class="card">
        <h2>My Tickets</h2>
        <button @click="fetchMyTickets" class="btn btn-secondary mb-3">Refresh List</button>
        
        <div v-if="loading" class="loading-state">Loading tickets...</div>
        
        <table v-else-if="tickets.length > 0" class="data-table">
          <thead>
            <tr>
              <th>Ticket Code</th>
              <th>Subject</th>
              <th>Category</th>
              <th>Priority</th>
              <th>Status</th>
              <th>Created At</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="ticket in tickets" :key="ticket.id">
              <td><strong>{{ ticket.ticketNumber }}</strong></td>
              <td>{{ ticket.title || ticket.subject }}</td>
              <td>{{ getCategoryName(ticket.categoryId) }}</td>
              <td>
                <span :class="['badge', getPriorityClass(ticket.priorityId)]">
                  {{ getPriorityName(ticket.priorityId) }}
                </span>
              </td>
              <td>
                <span :class="['badge', getStatusClass(ticket.statusId)]">
                  {{ getStatusName(ticket.statusId) }}
                </span>
              </td>
              <td>{{ formatDate(ticket.createdAt) }}</td>
              <td>
                <button @click="viewTicketDetail(ticket.id)" class="btn btn-info">View & Chat</button>
              </td>
            </tr>
          </tbody>
        </table>
        
        <div v-else class="empty-state">
          No tickets found. Submit a new ticket to get started.
        </div>
      </div>

      <!-- VIEW: CREATE TICKET -->
      <div v-if="activeView === 'create'" class="card">
        <h2>Submit a New Ticket</h2>
        <form @submit.prevent="handleCreateTicket" enctype="multipart/form-data">
          <div class="form-group">
            <label for="ticket-title">Subject / Title:</label>
            <input 
              type="text" 
              id="ticket-title" 
              v-model="ticketForm.title" 
              required 
              placeholder="Briefly describe the issue"
            />
          </div>

          <div class="grid-2">
            <div class="form-group">
              <label for="ticket-category">Category:</label>
              <select id="ticket-category" v-model.number="ticketForm.categoryId" required>
                <option v-for="c in categories" :key="c.id" :value="c.id">
                  {{ c.categoryName }}
                </option>
              </select>
            </div>
            
            <div class="form-group">
              <label for="ticket-priority">Priority:</label>
              <select id="ticket-priority" v-model.number="ticketForm.priorityId" required>
                <option :value="1">Low</option>
                <option :value="2">Medium</option>
                <option :value="3">High</option>
              </select>
            </div>
          </div>

          <div class="form-group">
            <label for="ticket-desc">Detailed Description:</label>
            <textarea 
              id="ticket-desc" 
              v-model="ticketForm.description" 
              required 
              rows="6" 
              placeholder="Explain the problem in detail so our support staff can help"
            ></textarea>
          </div>

          <!-- Attachments Section -->
          <div class="form-group">
            <label for="ticket-files">Attach Files (Images / PDF up to 10MB, others up to 5MB):</label>
            <input 
              type="file" 
              id="ticket-files" 
              multiple 
              @change="handleFileChange"
              class="file-input"
            />
            <div v-if="ticketForm.files.length > 0" class="file-list">
              Selected files:
              <ul>
                <li v-for="(file, idx) in ticketForm.files" :key="idx">
                  {{ file.name }} ({{ (file.size / 1024 / 1024).toFixed(2) }} MB)
                </li>
              </ul>
            </div>
          </div>

          <!-- Google Drive Video link option -->
          <div class="form-group">
            <label for="ticket-gdrive-link">Google Drive Video Link (Optional):</label>
            <input 
              type="url" 
              id="ticket-gdrive-link" 
              v-model="ticketForm.link" 
              placeholder="https://drive.google.com/file/d/..."
            />
            <small class="help-text">Note: Video uploads must be shared via Google Drive link.</small>
          </div>

          <button type="submit" class="btn btn-primary" :disabled="loading">
            {{ loading ? 'Submitting Ticket...' : 'Submit Ticket' }}
          </button>
        </form>
      </div>

      <!-- VIEW: SEARCH TICKET BY CODE -->
      <div v-if="activeView === 'search'" class="card">
        <h2>Search Ticket</h2>
        <form @submit.prevent="handleSearchTicket" class="search-form">
          <input 
            type="text" 
            v-model="searchCode" 
            placeholder="Enter Ticket Code (e.g. CS-0001)" 
            required
            class="search-input"
          />
          <button type="submit" class="btn btn-primary">Search</button>
        </form>

        <div v-if="searchedTicket" class="search-result mt-4">
          <h3>Search Result</h3>
          <div class="ticket-summary">
            <p><strong>Code:</strong> {{ searchedTicket.ticketNumber }}</p>
            <p><strong>Subject:</strong> {{ searchedTicket.subject || searchedTicket.title }}</p>
            <p><strong>Status:</strong> {{ getStatusName(searchedTicket.statusId) }}</p>
            <button @click="viewTicketDetail(searchedTicket.id)" class="btn btn-info mt-2">
              Open Full Detail & View History
            </button>
          </div>
        </div>
      </div>

      <!-- VIEW: TICKET DETAIL & CHAT WINDOW -->
      <div v-if="activeView === 'detail' && selectedTicket" class="ticket-details-layout">
        <!-- Ticket Meta Card -->
        <div class="card">
          <div class="ticket-header-row">
            <h2>Ticket Info: {{ selectedTicket.ticketNumber }}</h2>
            <span :class="['badge', getStatusClass(selectedTicket.statusId)]">
              {{ getStatusName(selectedTicket.statusId) }}
            </span>
          </div>

          <div class="ticket-meta-info mt-3">
            <p><strong>Subject:</strong> {{ selectedTicket.subject || selectedTicket.title }}</p>
            <p><strong>Category:</strong> {{ getCategoryName(selectedTicket.categoryId) }}</p>
            <p><strong>Priority:</strong> {{ getPriorityName(selectedTicket.priorityId) }}</p>
            <p><strong>Created At:</strong> {{ formatDate(selectedTicket.createdAt) }}</p>
            <div class="description-box">
              <strong>Initial Description:</strong>
              <p class="whitespace-pre">{{ selectedTicket.description }}</p>
            </div>
            
            <div v-if="selectedTicket.statusId === 3" class="closed-reason-box mt-3">
              <strong>Ticket Closed:</strong>
              <p><strong>Reason:</strong> {{ selectedTicket.closedReason || 'No reason specified' }}</p>
              <p><strong>Closed At:</strong> {{ formatDate(selectedTicket.updatedAt) }}</p>
            </div>

            <!-- User Close Ticket Action -->
            <div v-if="selectedTicket.statusId !== 3" class="close-ticket-section mt-3">
              <button v-if="!showCloseForm" @click="showCloseForm = true" class="btn btn-danger">
                Close Ticket
              </button>
              <div v-else class="card mt-2" style="border: 1px solid #dc3545; padding: 15px; margin-top: 10px;">
                <h4>Close Ticket Confirmation</h4>
                <div class="form-group mt-2">
                  <label for="close-reason">Reason for closing:</label>
                  <textarea 
                    id="close-reason" 
                    v-model="closeReasonInput" 
                    rows="2" 
                    placeholder="Describe why you want to close this ticket..."
                    style="margin-top: 5px;"
                  ></textarea>
                </div>
                <div class="mt-2">
                  <button @click="confirmCloseTicket" class="btn btn-danger" :disabled="loading">
                    Confirm Close
                  </button>
                  <button @click="showCloseForm = false; closeReasonInput = ''" class="btn btn-secondary ml-2">
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Chat / History Card -->
        <div class="card mt-4">
          <div class="ticket-header-row mb-3">
            <h3>History & Chat Thread</h3>
            <button @click="viewTicketDetail(selectedTicket.id)" class="btn btn-secondary" :disabled="loading">
              {{ loading ? 'Refreshing...' : 'Refresh Messages' }}
            </button>
          </div>
          
          <div class="chat-thread">
            <!-- Display the initial report description as the first message -->
            <div class="chat-message system">
              <div class="msg-header">
                <span class="sender">Original Ticket Details</span>
                <span class="time">{{ formatDate(selectedTicket.createdAt) }}</span>
              </div>
              <div class="msg-body">
                <p>{{ selectedTicket.description }}</p>
              </div>
            </div>

            <!-- Thread Messages -->
            <div 
              v-for="msg in historyMessages" 
              :key="msg.id" 
              :class="['chat-message', { 'me': msg.userId === currentUser.id }]"
            >
              <div class="msg-header">
                <span class="sender">{{ msg.userEmail }} ({{ msg.userId === currentUser.id ? 'You' : 'Agent/Support' }})</span>
                <span class="time">{{ formatDate(msg.createdAt) }}</span>
              </div>
              <div class="msg-body">
                <p>{{ msg.ticketDescription }}</p>
                
                <!-- Action updates (like status changes logged in history) -->
                <div v-if="msg.action" class="action-info">
                  <em>Action: {{ msg.action }}</em>
                </div>

                <!-- Attachments in history -->
                <div v-if="msg.attachmentsR2" class="msg-attachment">
                  <strong>Attachment File:</strong> 
                  <a :href="msg.attachmentsR2" target="_blank" download>
                    Download Attachment File
                  </a>
                </div>
                <div v-if="msg.attachmentsGdrive" class="msg-attachment">
                  <strong>Google Drive Link:</strong> 
                  <a :href="msg.attachmentsGdrive" target="_blank">
                    Open Google Drive Link
                  </a>
                </div>
              </div>
            </div>
          </div>

          <!-- Add Message / Chat Box -->
          <div class="chat-input-box mt-3">
            <h4>Add Message to Ticket</h4>
            <form @submit.prevent="handleAddChatMessage" enctype="multipart/form-data">
              <div class="form-group">
                <textarea 
                  v-model="chatForm.description" 
                  required 
                  rows="3" 
                  placeholder="Type your message here..."
                ></textarea>
              </div>

              <div class="grid-2">
                <div class="form-group">
                  <label for="chat-file">Attach File (Optional):</label>
                  <input 
                    type="file" 
                    id="chat-file" 
                    @change="handleChatFileChange"
                  />
                </div>
                
                <div class="form-group">
                  <label for="chat-link">Google Drive Link (Optional):</label>
                  <input 
                    type="url" 
                    id="chat-link" 
                    v-model="chatForm.link" 
                    placeholder="https://drive.google.com/file/d/..."
                  />
                </div>
              </div>

              <button type="submit" class="btn btn-primary" :disabled="loading || selectedTicket.statusId === 3">
                {{ loading ? 'Sending...' : 'Send Message' }}
              </button>
              <span v-if="selectedTicket.statusId === 3" class="text-danger ml-2">
                Ticket is Closed. You cannot reply.
              </span>
            </form>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import api from './services/api';

export default {
  name: 'App',
  data() {
    return {
      // Auth State
      token: localStorage.getItem('user_token') || '',
      authTab: 'login',
      currentUser: {
        id: 0,
        email: '',
        role: ''
      },

      // Navigation & Loading State
      activeView: 'list', // 'list', 'create', 'search', 'detail'
      loading: false,
      errorMessage: '',
      successMessage: '',

      // Forms
      loginForm: {
        email: '',
        password: ''
      },
      registerForm: {
        firstName: '',
        lastName: '',
        email: '',
        phoneNumber: '',
        password: ''
      },
      ticketForm: {
        title: '',
        description: '',
        categoryId: 1,
        priorityId: 1,
        files: [],
        link: ''
      },
      chatForm: {
        description: '',
        file: null,
        link: ''
      },

      // Lists & Selections
      tickets: [],
      categories: [],
      searchCode: '',
      searchedTicket: null,

      // Selected Ticket Details
      selectedTicket: null,
      historyMessages: [],

      // Close Ticket Form State
      showCloseForm: false,
      closeReasonInput: ''
    };
  },
  created() {
    if (this.token) {
      this.fetchCurrentUser();
      this.fetchCategories();
      this.fetchMyTickets();
    }
  },
  methods: {
    // Alert helper
    setError(msg) {
      this.errorMessage = msg;
      this.successMessage = '';
      setTimeout(() => {
        this.errorMessage = '';
      }, 5000);
    },
    setSuccess(msg) {
      this.successMessage = msg;
      this.errorMessage = '';
      setTimeout(() => {
        this.successMessage = '';
      }, 5000);
    },

    // Auth actions
    async handleLogin() {
      this.loading = true;
      try {
        const response = await api.post('/auth/login', this.loginForm);
        // The API returns AuthTokenResponse wrapped in SuccessResponse structure: response.data.data
        const authData = response.data.data;
        
        localStorage.setItem('user_token', authData.accessToken);
        this.token = authData.accessToken;
        
        this.setSuccess('Logged in successfully!');
        await this.fetchCurrentUser();
        await this.fetchCategories();
        this.activeView = 'list';
        await this.fetchMyTickets();
        
        // Reset login form
        this.loginForm.email = '';
        this.loginForm.password = '';
      } catch (err) {
        const msg = err.response?.data?.message || 'Login failed. Please check credentials.';
        this.setError(msg);
      } finally {
        this.loading = false;
      }
    },

    async handleRegister() {
      this.loading = true;
      try {
        await api.post('/auth/register', this.registerForm);
        this.setSuccess('Registration successful! Please login with your account.');
        this.authTab = 'login';
        
        // Reset register form
        this.registerForm.firstName = '';
        this.registerForm.lastName = '';
        this.registerForm.email = '';
        this.registerForm.phoneNumber = '';
        this.registerForm.password = '';
      } catch (err) {
        const msg = err.response?.data?.message || 'Registration failed.';
        this.setError(msg);
      } finally {
        this.loading = false;
      }
    },

    logout() {
      localStorage.removeItem('user_token');
      this.token = '';
      this.currentUser = { id: 0, email: '', role: '' };
      this.tickets = [];
      this.selectedTicket = null;
      this.historyMessages = [];
      this.activeView = 'list';
    },

    async fetchCurrentUser() {
      try {
        const res = await api.get('/auth/me');
        this.currentUser = res.data.data;
      } catch (err) {
        this.logout();
      }
    },

    async fetchCategories() {
      try {
        const res = await api.get('/category/');
        this.categories = res.data.data;
      } catch (err) {
        console.error('Failed to load categories', err);
      }
    },

    // Ticket List & Detail
    async fetchMyTickets() {
      this.loading = true;
      try {
        const res = await api.get('/ticket/my/');
        // Backend returns "No data found" as an error or empty array.
        // Handled appropriately.
        this.tickets = res.data.data || [];
      } catch (err) {
        // If 404 No Data Found, we can just treat it as empty
        if (err.response?.status === 404) {
          this.tickets = [];
        } else {
          this.setError('Failed to fetch tickets');
        }
      } finally {
        this.loading = false;
      }
    },

    openCreateForm() {
      this.activeView = 'create';
      this.ticketForm.title = '';
      this.ticketForm.description = '';
      this.ticketForm.categoryId = this.categories[0]?.id || 1;
      this.ticketForm.priorityId = 1;
      this.ticketForm.files = [];
      this.ticketForm.link = '';
    },

    handleFileChange(event) {
      this.ticketForm.files = Array.from(event.target.files);
    },

    handleChatFileChange(event) {
      this.chatForm.file = event.target.files[0] || null;
    },

    async handleCreateTicket() {
      this.loading = true;
      try {
        const formData = new FormData();
        formData.append('title', this.ticketForm.title.trim());
        formData.append('description', this.ticketForm.description.trim());
        formData.append('categoryId', String(this.ticketForm.categoryId));
        formData.append('priorityId', String(this.ticketForm.priorityId));
        formData.append('statusId', '1'); // Default is Open
        formData.append('userId', String(this.currentUser.id));

        // Add attachments if any
        if (this.ticketForm.files.length > 0) {
          this.ticketForm.files.forEach((file) => {
            formData.append('file', file);
          });
        }

        // Add google drive link
        if (this.ticketForm.link.trim()) {
          formData.append('link', this.ticketForm.link.trim());
        }

        await api.post('/ticket/my/', formData, {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        });

        this.setSuccess('Ticket submitted successfully!');
        this.activeView = 'list';
        await this.fetchMyTickets();
      } catch (err) {
        const msg = err.response?.data?.message || 'Failed to submit ticket.';
        this.setError(msg);
      } finally {
        this.loading = false;
      }
    },

    async handleSearchTicket() {
      if (!this.searchCode.trim()) return;
      this.loading = true;
      this.searchedTicket = null;
      try {
        const res = await api.get('/ticket/my/search', {
          params: { ticketNumber: this.searchCode.trim() }
        });
        this.searchedTicket = res.data.data;
        if (!this.searchedTicket) {
          this.setError('Ticket not found.');
        }
      } catch (err) {
        const msg = err.response?.data?.message || 'Ticket not found.';
        this.setError(msg);
      } finally {
        this.loading = false;
      }
    },

    async viewTicketDetail(ticketId) {
      this.loading = true;
      this.activeView = 'detail';
      this.showCloseForm = false; // Reset close form state
      this.closeReasonInput = '';
      try {
        // 1. Fetch ticket details
        const detailRes = await api.get(`/ticket/my/${ticketId}`);
        this.selectedTicket = detailRes.data.data;

        // 2. Fetch history messages
        const historyRes = await api.get(`/ticket/my/${ticketId}/history`);
        // History endpoint returns Response with histories list in `data.histories`
        // let's check structured format from dto: HistoryResponse: { histories: [] }
        this.historyMessages = historyRes.data.data?.histories || [];
      } catch (err) {
        this.setError('Failed to fetch ticket details or history.');
        this.activeView = 'list';
      } finally {
        this.loading = false;
      }
    },

    async confirmCloseTicket() {
      if (!this.selectedTicket) return;
      this.loading = true;
      try {
        const payload = {
          statusId: 3, // Status Closed
          closedReason: this.closeReasonInput.trim() || 'Closed by user'
        };
        await api.put(`/ticket/my/${this.selectedTicket.id}`, payload);
        this.setSuccess('Ticket closed successfully!');
        this.showCloseForm = false;
        this.closeReasonInput = '';
        // Reload details to show updated status, closedReason, and updatedAt
        await this.viewTicketDetail(this.selectedTicket.id);
      } catch (err) {
        const msg = err.response?.data?.message || 'Failed to close ticket.';
        this.setError(msg);
      } finally {
        this.loading = false;
      }
    },

    async handleAddChatMessage() {
      if (!this.chatForm.description.trim()) return;
      this.loading = true;
      try {
        const formData = new FormData();
        formData.append('description', this.chatForm.description.trim());
        
        if (this.chatForm.file) {
          formData.append('file', this.chatForm.file);
        }
        
        if (this.chatForm.link.trim()) {
          formData.append('link', this.chatForm.link.trim());
        }

        await api.post(`/ticket/my/${this.selectedTicket.id}/history`, formData, {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        });

        this.setSuccess('Reply sent successfully!');
        
        // Reset form
        this.chatForm.description = '';
        this.chatForm.file = null;
        this.chatForm.link = '';
        
        // Reset file input element visually
        const fileInput = document.getElementById('chat-file');
        if (fileInput) fileInput.value = '';

        // Reload the history
        await this.viewTicketDetail(this.selectedTicket.id);
      } catch (err) {
        const msg = err.response?.data?.message || 'Failed to send reply.';
        this.setError(msg);
      } finally {
        this.loading = false;
      }
    },

    backToList() {
      this.activeView = 'list';
      this.selectedTicket = null;
      this.historyMessages = [];
      this.fetchMyTickets();
    },

    // UI Helpers
    getCategoryName(catId) {
      const cat = this.categories.find(c => c.id === catId);
      return cat ? cat.categoryName : `Category #${catId}`;
    },
    getPriorityName(priorityId) {
      const priorities = { 1: 'Low', 2: 'Medium', 3: 'High' };
      return priorities[priorityId] || `Priority #${priorityId}`;
    },
    getPriorityClass(priorityId) {
      const classes = { 1: 'priority-low', 2: 'priority-medium', 3: 'priority-high' };
      return classes[priorityId] || '';
    },
    getStatusName(statusId) {
      const statuses = { 1: 'Open', 2: 'In Progress', 3: 'Closed' };
      return statuses[statusId] || `Status #${statusId}`;
    },
    getStatusClass(statusId) {
      const classes = { 1: 'status-open', 2: 'status-progress', 3: 'status-closed' };
      return classes[statusId] || '';
    },
    formatDate(dateStr) {
      if (!dateStr) return '-';
      const date = new Date(dateStr);
      return date.toLocaleString();
    }
  }
};
</script>

<style>
/* CSS Reset and Clean Styles */
* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
}

body {
  background-color: #f4f6f8;
  color: #333;
  padding: 20px;
}

.container {
  max-width: 1000px;
  margin: 0 auto;
}

.app-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-bottom: 20px;
  border-bottom: 2px solid #ddd;
  margin-bottom: 20px;
}

.user-profile {
  display: flex;
  align-items: center;
  gap: 15px;
}

.card {
  background-color: #fff;
  border: 1px solid #e1e4e8;
  border-radius: 6px;
  padding: 20px;
  margin-bottom: 20px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.05);
}

.card h2, .card h3 {
  margin-bottom: 15px;
  font-weight: 600;
}

/* Forms */
.form-group {
  margin-bottom: 15px;
}

.form-group label {
  display: block;
  font-weight: 600;
  margin-bottom: 5px;
}

.form-group input[type="text"],
.form-group input[type="email"],
.form-group input[type="password"],
.form-group input[type="url"],
.form-group select,
.form-group textarea {
  width: 100%;
  padding: 10px;
  border: 1px solid #ccc;
  border-radius: 4px;
  font-size: 14px;
}

.form-group textarea {
  resize: vertical;
}

.grid-2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 15px;
}

.file-input {
  display: block;
  margin-top: 5px;
}

.file-list {
  margin-top: 10px;
  font-size: 13px;
  color: #555;
  background-color: #f8f9fa;
  padding: 10px;
  border-radius: 4px;
}

.help-text {
  font-size: 12px;
  color: #666;
  margin-top: 4px;
  display: block;
}

/* Buttons */
.btn {
  display: inline-block;
  padding: 10px 20px;
  font-size: 14px;
  font-weight: 600;
  text-align: center;
  border: 1px solid transparent;
  border-radius: 4px;
  cursor: pointer;
  transition: opacity 0.2s;
}

.btn:hover {
  opacity: 0.9;
}

.btn:disabled {
  background-color: #ccc !important;
  cursor: not-allowed;
}

.btn-primary {
  background-color: #007bff;
  color: #fff;
}

.btn-secondary {
  background-color: #6c757d;
  color: #fff;
}

.btn-danger {
  background-color: #dc3545;
  color: #fff;
}

.btn-info {
  background-color: #17a2b8;
  color: #fff;
}

.mb-3 { margin-bottom: 15px; }
.mt-3 { margin-top: 15px; }
.mt-4 { margin-top: 20px; }
.ml-2 { margin-left: 10px; }

/* Tabs */
.auth-tabs, .main-tabs {
  display: flex;
  margin-bottom: 15px;
  border-bottom: 1px solid #ddd;
}

.auth-tab, .tab-button {
  padding: 10px 20px;
  background: none;
  border: none;
  cursor: pointer;
  font-size: 16px;
  border-bottom: 2px solid transparent;
}

.auth-tab.active, .tab-button.active {
  border-bottom: 2px solid #007bff;
  color: #007bff;
  font-weight: 600;
}

/* Msg Alerts */
.error-msg {
  background-color: #f8d7da;
  color: #721c24;
  padding: 12px;
  border-radius: 4px;
  margin-bottom: 15px;
  border: 1px solid #f5c6cb;
}

.success-msg {
  background-color: #d4edda;
  color: #155724;
  padding: 12px;
  border-radius: 4px;
  margin-bottom: 15px;
  border: 1px solid #c3e6cb;
}

/* Tables */
.data-table {
  width: 100%;
  border-collapse: collapse;
  margin-top: 10px;
}

.data-table th, .data-table td {
  padding: 12px;
  border: 1px solid #ddd;
  text-align: left;
}

.data-table th {
  background-color: #f8f9fa;
  font-weight: 600;
}

/* Badges */
.badge {
  display: inline-block;
  padding: 4px 8px;
  font-size: 12px;
  font-weight: 600;
  border-radius: 12px;
  text-transform: uppercase;
}

.priority-low { background-color: #e2f0d9; color: #385723; }
.priority-medium { background-color: #fff2cc; color: #7f6000; }
.priority-high { background-color: #fce4d6; color: #c65911; }

.status-open { background-color: #c9daf8; color: #1c4587; }
.status-progress { background-color: #fff2cc; color: #7f6000; }
.status-closed { background-color: #f3f3f3; color: #666; }

/* Detail View Layout */
.ticket-header-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.ticket-meta-info p {
  margin-bottom: 8px;
}

.description-box {
  background-color: #f8f9fa;
  border-left: 4px solid #007bff;
  padding: 15px;
  margin-top: 15px;
  border-radius: 4px;
}

.closed-reason-box {
  background-color: #fce8e6;
  border-left: 4px solid #dc3545;
  padding: 15px;
  margin-top: 15px;
  border-radius: 4px;
}

.whitespace-pre {
  white-space: pre-wrap;
}

/* Search Form */
.search-form {
  display: flex;
  gap: 10px;
}

.search-input {
  flex-grow: 1;
  padding: 10px;
  border: 1px solid #ccc;
  border-radius: 4px;
}

/* Chat thread */
.chat-thread {
  max-height: 400px;
  overflow-y: auto;
  border: 1px solid #ddd;
  border-radius: 4px;
  padding: 15px;
  background-color: #fdfdfd;
  margin-top: 10px;
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.chat-message {
  background-color: #f1f3f5;
  border-radius: 8px;
  padding: 12px;
  max-width: 80%;
  align-self: flex-start;
}

.chat-message.me {
  background-color: #e3f2fd;
  align-self: flex-end;
  border-right: 4px solid #007bff;
}

.chat-message.system {
  background-color: #f8f9fa;
  border: 1px dashed #ccc;
  max-width: 100%;
  align-self: stretch;
}

.msg-header {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: #666;
  margin-bottom: 6px;
  gap: 20px;
}

.msg-header .sender {
  font-weight: 600;
}

.msg-body p {
  font-size: 14px;
  line-height: 1.4;
}

.msg-attachment {
  margin-top: 8px;
  font-size: 12px;
  background: #fff;
  padding: 6px;
  border-radius: 4px;
  border: 1px solid #eee;
}

.action-info {
  margin-top: 6px;
  font-size: 12px;
  color: #7f6000;
}

.text-danger { color: #dc3545; }
.loading-state, .empty-state {
  text-align: center;
  padding: 30px;
  color: #666;
}

/* Responsive Media Queries */
@media (max-width: 768px) {
  body {
    padding: 10px;
  }
  
  .app-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
  
  .user-profile {
    width: 100%;
    justify-content: space-between;
    font-size: 13px;
  }
  
  .grid-2 {
    grid-template-columns: 1fr;
    gap: 10px;
  }
  
  .data-table {
    display: block;
    overflow-x: auto;
    white-space: nowrap;
  }
  
  .chat-message {
    max-width: 95%;
  }
  
  .auth-tabs, .main-tabs {
    flex-wrap: wrap;
  }
  
  .auth-tab, .tab-button {
    padding: 8px 12px;
    font-size: 14px;
    flex-grow: 1;
    text-align: center;
  }

  .ticket-header-row {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }

  .ticket-header-row button {
    width: 100%;
  }
}
</style>
