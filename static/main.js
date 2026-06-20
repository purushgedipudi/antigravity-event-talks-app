// Global App State
let appState = {
    releases: [],
    selectedRelease: null,
    selectedTemplate: 'default',
    isLoading: false
};

// DOM Elements
const searchInput = document.getElementById('search-input');
const typeFilter = document.getElementById('type-filter');
const refreshBtn = document.getElementById('refresh-btn');
const refreshSpinner = document.getElementById('refresh-spinner');
const lastUpdatedText = document.getElementById('last-updated-text');
const loadingState = document.getElementById('loading-state');
const errorState = document.getElementById('error-state');
const errorMessage = document.getElementById('error-message');
const retryBtn = document.getElementById('retry-btn');
const releasesList = document.getElementById('releases-list');

// Composer DOM Elements
const composerPanel = document.getElementById('composer-panel');
const composerEmpty = document.getElementById('composer-empty');
const composerContent = document.getElementById('composer-content');
const closeComposerBtn = document.getElementById('close-composer');
const metaType = document.getElementById('meta-type');
const metaDate = document.getElementById('meta-date');
const tweetTextarea = document.getElementById('tweet-textarea');
const tweetBtn = document.getElementById('tweet-btn');
const charCounter = document.getElementById('char-counter');
const charProgressRing = document.getElementById('char-progress-ring');
const tweetPreviewText = document.getElementById('tweet-preview-text');
const previewLinkTitle = document.getElementById('preview-link-title');
const templateChips = document.querySelectorAll('.template-chips .chip');

// Stats DOM Elements
const statTotal = document.getElementById('stat-total');
const statFeatures = document.getElementById('stat-features');
const statAnnouncements = document.getElementById('stat-announcements');

// X-Twitter Progress Ring Setup
const ringRadius = 14;
const ringCircumference = 2 * Math.PI * ringRadius;
charProgressRing.style.strokeDasharray = `${ringCircumference} ${ringCircumference}`;
charProgressRing.style.strokeDashoffset = ringCircumference;

// Templates Dictionary
const TWEET_TEMPLATES = {
    default: (note, snippet) => `Google Cloud BigQuery update! 🚀\n\n[${note.type}] ${snippet}\n\nRead more: ${note.link}\n\n#BigQuery`,
    tech: (note, snippet) => `🔥 BIG news for BigQuery users!\n\nGoogle Cloud released a new ${note.type}:\n${snippet}\n\nDetails here: ${note.link}\n\n#BigQuery #GCP`,
    bullet: (note, snippet) => `Latest BigQuery Update (${note.date}):\n\n🔹 Type: ${note.type}\n🔹 Details: ${snippet}\n\n🔗 ${note.link}\n\n#GCP #Data`,
    short: (note, snippet) => `New BigQuery release (${note.type}):\n\n${snippet}\n\n${note.link}`
};

// Initialize Application
document.addEventListener('DOMContentLoaded', () => {
    fetchReleases();
    setupEventListeners();
});

// Setup Event Listeners
function setupEventListeners() {
    refreshBtn.addEventListener('click', () => fetchReleases(true));
    retryBtn.addEventListener('click', () => fetchReleases(true));
    
    // Filter and search
    searchInput.addEventListener('input', filterAndRenderReleases);
    typeFilter.addEventListener('change', filterAndRenderReleases);
    
    // Textarea interaction
    tweetTextarea.addEventListener('input', handleTweetInput);
    
    // Tweet submit
    tweetBtn.addEventListener('click', postTweet);
    
    // Template selection
    templateChips.forEach(chip => {
        chip.addEventListener('click', (e) => {
            templateChips.forEach(c => c.classList.remove('active'));
            chip.classList.add('active');
            appState.selectedTemplate = chip.dataset.template;
            generateTweetContent();
        });
    });
    
    // Close composer for responsive layouts
    closeComposerBtn.addEventListener('click', () => {
        composerPanel.classList.remove('active');
    });
}

// Fetch Release Notes
async function fetchReleases(force = false) {
    if (appState.isLoading) return;
    
    appState.isLoading = true;
    showLoading();
    refreshSpinner.classList.remove('paused');
    
    try {
        const url = `/api/releases?refresh=${force}`;
        const response = await fetch(url);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const result = await response.json();
        
        if (result.success) {
            appState.releases = result.data;
            lastUpdatedText.textContent = `Last sync: ${result.last_updated}`;
            
            // Calculate stats
            updateStats();
            
            // Render releases
            filterAndRenderReleases();
            
            // Show Success Notification
            if (force) {
                showToast("Feed refreshed successfully", "success");
            }
        } else {
            throw new Error(result.error || "Unknown server error occurred.");
        }
        
    } catch (error) {
        console.error("Fetch error:", error);
        showError(error.message);
        showToast("Failed to refresh release notes", "error");
    } finally {
        appState.isLoading = false;
        refreshSpinner.classList.add('paused');
    }
}

// Stats counter updater
function updateStats() {
    const total = appState.releases.length;
    const features = appState.releases.filter(r => r.type.toLowerCase() === 'feature').length;
    const announcements = appState.releases.filter(r => r.type.toLowerCase() === 'announcement').length;
    
    // Animate stats numbers
    animateNumber(statTotal, total);
    animateNumber(statFeatures, features);
    animateNumber(statAnnouncements, announcements);
}

// Count animator
function animateNumber(element, target) {
    let current = 0;
    const increment = Math.ceil(target / 15); // Adjust for animation speed
    const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
            element.textContent = target;
            clearInterval(timer);
        } else {
            element.textContent = current;
        }
    }, 20);
}

// Filter and Render
function filterAndRenderReleases() {
    const searchQuery = searchInput.value.toLowerCase().trim();
    const filterValue = typeFilter.value;
    
    const filtered = appState.releases.filter(note => {
        // Search filter match
        const matchesSearch = 
            note.date.toLowerCase().includes(searchQuery) ||
            note.type.toLowerCase().includes(searchQuery) ||
            note.text.toLowerCase().includes(searchQuery);
            
        // Type filter match
        let matchesType = false;
        if (filterValue === 'all') {
            matchesType = true;
        } else if (filterValue === 'other') {
            const knownTypes = ['feature', 'announcement', 'changed', 'deprecated', 'resolved'];
            matchesType = !knownTypes.includes(note.type.toLowerCase());
        } else {
            matchesType = note.type.toLowerCase() === filterValue.toLowerCase();
        }
        
        return matchesSearch && matchesType;
    });
    
    renderFeedList(filtered);
}

// Render cards list in DOM
function renderFeedList(items) {
    if (items.length === 0) {
        releasesList.innerHTML = `
            <div class="card" style="padding: 40px; text-align: center; color: var(--text-muted);">
                <svg xmlns="http://www.w3.org/2005/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="margin-bottom:12px; opacity:0.5;"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
                <p>No release updates match your search filters.</p>
            </div>
        `;
        showContent();
        return;
    }
    
    releasesList.innerHTML = '';
    
    items.forEach(note => {
        const card = document.createElement('div');
        card.className = `release-card`;
        card.setAttribute('data-type', note.type);
        card.setAttribute('data-id', note.id);
        
        if (appState.selectedRelease && appState.selectedRelease.id === note.id) {
            card.classList.add('selected');
        }
        
        // Define badge type class
        const typeLower = note.type.toLowerCase();
        const badgeClass = ['feature', 'announcement', 'changed', 'deprecated', 'resolved'].includes(typeLower) 
            ? `badge-${typeLower}` 
            : 'badge-default';
            
        card.innerHTML = `
            <div class="card-header">
                <div class="header-badges">
                    <span class="badge ${badgeClass}">${note.type}</span>
                </div>
                <span class="card-date">${note.date}</span>
            </div>
            <div class="card-body">
                ${note.html || `<p>${note.text}</p>`}
            </div>
            <div class="card-footer">
                <a href="${note.link}" target="_blank" class="source-link" onclick="event.stopPropagation();">
                    <span>Source Notes</span>
                    <svg xmlns="http://www.w3.org/2005/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
                </a>
                <span class="tweet-action-indicator">
                    <span>Select to Tweet</span>
                    <svg xmlns="http://www.w3.org/2005/svg" width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
                </span>
            </div>
        `;
        
        card.addEventListener('click', () => selectRelease(note));
        releasesList.appendChild(card);
    });
    
    showContent();
}

// Select Release Note
function selectRelease(note) {
    appState.selectedRelease = note;
    
    // Highlight Card
    document.querySelectorAll('.release-card').forEach(card => {
        card.classList.remove('selected');
        if (card.getAttribute('data-id') === note.id) {
            card.classList.add('selected');
        }
    });
    
    // Activate Composer Panel
    composerEmpty.classList.add('hidden');
    composerContent.classList.remove('hidden');
    composerPanel.classList.add('active'); // Slide-in for mobile/tablet
    
    // Populate Composer Metadata
    metaDate.textContent = note.date;
    metaType.textContent = note.type;
    
    // Remove old type classes, add current
    metaType.className = 'badge';
    const typeLower = note.type.toLowerCase();
    const badgeClass = ['feature', 'announcement', 'changed', 'deprecated', 'resolved'].includes(typeLower) 
        ? `badge-${typeLower}` 
        : 'badge-default';
    metaType.classList.add(badgeClass);
    
    // Populate preview card details
    previewLinkTitle.textContent = `BigQuery Release Notes - ${note.date}`;
    
    // Generate text content
    generateTweetContent();
    
    // Scroll composer into view on mobile
    if (window.innerWidth <= 1100) {
        composerPanel.scrollIntoView({ behavior: 'smooth' });
    }
}

// Compile content based on selected note & style template
function generateTweetContent() {
    const note = appState.selectedRelease;
    if (!note) return;
    
    const templateFn = TWEET_TEMPLATES[appState.selectedTemplate] || TWEET_TEMPLATES.default;
    
    // Determine maximum snippet length to stay under 280
    // Standard link is counted as 23 characters by Twitter's shortener
    // Let's compute base length of the template with link substituted as 23 chars
    const tempText = templateFn(note, "");
    // Replace URL length with 23
    const staticLen = tempText.length - note.link.length + 23;
    const maxSnippetLen = Math.max(50, 280 - staticLen - 8); // 8 chars extra buffer
    
    let textSnippet = note.text;
    if (textSnippet.length > maxSnippetLen) {
        textSnippet = textSnippet.substring(0, maxSnippetLen - 3) + "...";
    }
    
    const compiled = templateFn(note, textSnippet);
    tweetTextarea.value = compiled;
    
    // Update character counters
    handleTweetInput();
}

// Event handler for textarea input
function handleTweetInput() {
    const text = tweetTextarea.value;
    
    // Twitter counts links as 23 chars. Let's write a quick proxy for length
    const twitterLength = calculateTwitterLength(text);
    const charsRemaining = 280 - twitterLength;
    
    // Update label text
    charCounter.textContent = charsRemaining;
    
    // Update classes based on remaining characters
    charCounter.className = 'char-counter';
    if (charsRemaining < 0) {
        charCounter.classList.add('danger');
        tweetBtn.disabled = true;
    } else if (charsRemaining <= 40) {
        charCounter.classList.add('warning');
        tweetBtn.disabled = false;
    } else {
        tweetBtn.disabled = false;
    }
    
    // Update Circular Progress Bar
    const percent = Math.min(100, (twitterLength / 280) * 100);
    const offset = ringCircumference - (percent / 100) * ringCircumference;
    charProgressRing.style.strokeDashoffset = offset;
    
    // Adjust circle color
    if (charsRemaining < 0) {
        charProgressRing.style.stroke = 'var(--gcp-red)';
    } else if (charsRemaining <= 40) {
        charProgressRing.style.stroke = 'var(--gcp-yellow)';
    } else {
        charProgressRing.style.stroke = 'var(--gcp-blue)';
    }
    
    // Update preview feed card text
    tweetPreviewText.textContent = text || 'Compose your message...';
}

// Twitter link character count resolver
function calculateTwitterLength(text) {
    // Regex for standard URL matching
    const urlRegex = /https?:\/\/[^\s]+/g;
    let urlMatches = text.match(urlRegex) || [];
    
    let length = text.length;
    urlMatches.forEach(url => {
        // Subtract URL original length and add 23 (standard Twitter shortener representation)
        length = length - url.length + 23;
    });
    return length;
}

// Post Tweet via X Web Intent URL
function postTweet() {
    const text = tweetTextarea.value.trim();
    if (!text) return;
    
    const twitterLength = calculateTwitterLength(text);
    if (twitterLength > 280) {
        showToast("Tweet exceeds the 280 character limit!", "error");
        return;
    }
    
    // Generate X Intent URL
    const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`;
    
    // Open in a new window/tab
    window.open(url, '_blank', 'width=550,height=420,resizable=yes,scrollbars=yes');
    
    // Show success notification
    showToast("Opened Twitter composer!", "success");
}

// Page States Helpers
function showLoading() {
    loadingState.classList.remove('hidden');
    errorState.classList.add('hidden');
    releasesList.classList.add('hidden');
}

function showError(msg) {
    loadingState.classList.add('hidden');
    errorState.classList.remove('hidden');
    releasesList.classList.add('hidden');
    errorMessage.textContent = msg;
}

function showContent() {
    loadingState.classList.add('hidden');
    errorState.classList.add('hidden');
    releasesList.classList.remove('hidden');
}

// Toast alerts helper
function showToast(message, type = 'info') {
    const toastContainer = document.getElementById('toast-container');
    
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    let icon = '';
    if (type === 'success') {
        icon = `<svg xmlns="http://www.w3.org/2005/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>`;
    } else if (type === 'error') {
        icon = `<svg xmlns="http://www.w3.org/2005/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>`;
    } else {
        icon = `<svg xmlns="http://www.w3.org/2005/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="8"></line><line x1="12" y1="12" x2="12" y2="16"></line></svg>`;
    }
    
    toast.innerHTML = `
        ${icon}
        <span>${message}</span>
        <button class="toast-close">&times;</button>
    `;
    
    // Close button event
    toast.querySelector('.toast-close').addEventListener('click', () => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(20px)';
        setTimeout(() => toast.remove(), 300);
    });
    
    toastContainer.appendChild(toast);
    
    // Auto-remove toast after 4.5 seconds
    setTimeout(() => {
        if (toast.parentNode) {
            toast.style.opacity = '0';
            toast.style.transform = 'translateY(20px)';
            setTimeout(() => toast.remove(), 300);
        }
    }, 4500);
}
