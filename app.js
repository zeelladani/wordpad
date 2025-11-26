// Import Firebase modules
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";
import { 
    getFirestore, 
    collection, 
    doc, 
    setDoc, 
    getDoc, 
    deleteDoc,
    query,
    where,
    getDocs,
    serverTimestamp,
    Timestamp
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

// Your web app's Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyAI2M-g_OWsWCyIoIaVy4bE6ryybSuo570",
    authDomain: "word-note-70382.firebaseapp.com",
    projectId: "word-note-70382",
    storageBucket: "word-note-70382.firebaseapp.com",
    messagingSenderId: "376095404213",
    appId: "1:376095404213:web:321bf4f82f1e3e9e194efc"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

document.addEventListener("DOMContentLoaded", function () {
  // DOM Elements
  const sidebar = document.querySelector(".sidebar");
  const toggleSidebarBtn = document.getElementById("toggleSidebarBtn");
  const newTabBtn = document.getElementById("newTabBtn");
  const desktopNewTabBtn = document.getElementById("desktopNewTabBtn");
  const addTabBtn = document.getElementById("addTabBtn");
  const restoreTabBtn = document.getElementById("restoreTabBtn");
  const desktopRestoreTabBtn = document.getElementById("desktopRestoreTabBtn");
  const clearBtn = document.getElementById("clearBtn");
  const desktopClearBtn = document.getElementById("desktopClearBtn");
  const saveBtn = document.getElementById("saveBtn");
  const desktopSaveBtn = document.getElementById("desktopSaveBtn");
  const importBtn = document.getElementById("importBtn");
  const desktopImportBtn = document.getElementById("desktopImportBtn");
  const savePdfBtn = document.getElementById("savePdfBtn");
  const desktopSavePdfBtn = document.getElementById("desktopSavePdfBtn");
  const transferTabBtn = document.getElementById("transferTabBtn");
  const desktopTransferTabBtn = document.getElementById(
    "desktopTransferTabBtn"
  );
  const themeToggleBtn = document.getElementById("themeToggleBtn");
  const desktopThemeToggleBtn = document.getElementById(
    "desktopThemeToggleBtn"
  );
  const tabsContainer = document.getElementById("tabs");
  const editorContainer = document.getElementById("editorContainer");
  const wordCount = document.getElementById("wordCount");
  const charCount = document.getElementById("charCount");
  const lineCount = document.getElementById("lineCount");
  const saveStatus = document.getElementById("saveStatus");
  const increaseFontBtn = document.getElementById("increaseFontBtn");
  const decreaseFontBtn = document.getElementById("decreaseFontBtn");
  const desktopIncreaseFontBtn = document.getElementById(
    "desktopIncreaseFontBtn"
  );
  const desktopDecreaseFontBtn = document.getElementById(
    "desktopDecreaseFontBtn"
  );
  const currentFontSize = document.getElementById("currentFontSize");
  const desktopCurrentFontSize = document.getElementById(
    "desktopCurrentFontSize"
  );
  const shortcutsModal = document.getElementById("shortcutsModal");
  const showShortcutsBtn = document.getElementById("showShortcutsBtn");
  const desktopShowShortcutsBtn = document.getElementById(
    "desktopShowShortcutsBtn"
  );
  const closeModalBtn = document.getElementById("closeModalBtn");
  const notification = document.getElementById("notification");

  // Transfer Tab Modal Elements
  const transferTabModal = document.getElementById("transferTabModal");
  const closeTransferModalBtn = document.getElementById(
    "closeTransferModalBtn"
  );
  const generateCodeBtn = document.getElementById("generateCodeBtn");
  const generatedCodeDisplay = document.getElementById("generatedCodeDisplay");
  const transferCode = document.getElementById("transferCode");
  const copyCodeBtn = document.getElementById("copyCodeBtn");
  const codeInput = document.getElementById("codeInput");
  const receiveTabBtn = document.getElementById("receiveTabBtn");

  // Mobile elements
  const mobileMenuBtn = document.getElementById("mobileMenuBtn");
  const mobileSidePanel = document.getElementById("mobileSidePanel");
  const closePanelBtn = document.getElementById("closePanelBtn");
  const overlay = document.getElementById("overlay");

  // Format buttons
  const formatButtons = {
    bold: document.getElementById("boldBtn"),
    italic: document.getElementById("italicBtn"),
    underline: document.getElementById("underlineBtn"),
    strikethrough: document.getElementById("strikethroughBtn"),
    alignLeft: document.getElementById("alignLeftBtn"),
    alignCenter: document.getElementById("alignCenterBtn"),
    alignRight: document.getElementById("alignRightBtn"),
    list: document.getElementById("listBtn"),
    orderedList: document.getElementById("orderedListBtn"),
    undo: document.getElementById("undoBtn"),
    redo: document.getElementById("redoBtn"),
  };

  // State variables
  let activeTab = null;
  let closedTabs = [];
  let saveTimeout = null;
  let isDarkTheme = true;
  let defaultFontSize = 15; // in pt
  let lastSavedTabsState = null; // Store the last saved tabs state

  // Initialize the app
  function initApp() {
    loadTheme();
    loadTabs();
    setupEventListeners();
    setupFirebaseCleanup();

    // Check if we need to collapse sidebar on load for medium screens
    if (window.innerWidth <= 992 && window.innerWidth > 768) {
      sidebar.classList.add("collapsed");
    }
  }

  // Set up Firebase cleanup for expired documents
  function setupFirebaseCleanup() {
    // Run cleanup immediately on load
    cleanupExpiredDocuments();
    
    // Then set interval to run every minute
    setInterval(cleanupExpiredDocuments, 60000);
  }

  // Function to clean up expired documents
  async function cleanupExpiredDocuments() {
    try {
      const transfersRef = collection(db, "transfers");
      const now = Timestamp.now();
      const q = query(transfersRef, where("expiresAt", "<", now));
      
      const querySnapshot = await getDocs(q);
      
      querySnapshot.forEach((document) => {
        deleteDoc(document.ref).catch(error => {
          console.error("Error deleting expired document:", error);
        });
      });
    } catch (error) {
      console.error("Error cleaning up expired documents:", error);
    }
  }

  // Theme management
  function loadTheme() {
    const savedTheme = localStorage.getItem("theme") || "dark";
    isDarkTheme = savedTheme === "dark";
    applyTheme();
  }

  function applyTheme() {
    if (isDarkTheme) {
      document.body.classList.remove("light-theme");
      themeToggleBtn.innerHTML = '<i class="fa-solid fa-sun"></i>';
      desktopThemeToggleBtn.innerHTML = '<i class="fa-solid fa-sun"></i>';
    } else {
      document.body.classList.add("light-theme");
      themeToggleBtn.innerHTML = '<i class="fa-solid fa-moon"></i>';
      desktopThemeToggleBtn.innerHTML = '<i class="fa-solid fa-moon"></i>';
    }
    localStorage.setItem("theme", isDarkTheme ? "dark" : "light");
  }

  function toggleTheme() {
    isDarkTheme = !isDarkTheme;
    applyTheme();
    showNotification(`Switched to ${isDarkTheme ? "dark" : "light"} theme`);
  }

  // Mobile side panel
  function openMobilePanel() {
    mobileSidePanel.classList.add("open");
    overlay.style.display = "block";
    document.body.style.overflow = "hidden";
  }

  function closeMobilePanel() {
    mobileSidePanel.classList.remove("open");
    overlay.style.display = "none";
    document.body.style.overflow = "";
  }

  // Tab management
  function loadTabs() {
    const savedTabs = JSON.parse(localStorage.getItem("tabs")) || [];
    console.log("Loading tabs from localStorage:", savedTabs);
    
    if (savedTabs.length === 0) {
      addNewTab();
    } else {
      savedTabs.forEach((tabId) => {
        // Check if tab content exists in localStorage before adding
        const savedContent = localStorage.getItem(tabId);
        if (savedContent !== null) {
          addNewTab(tabId, false);
        } else {
          console.warn(`Tab ${tabId} has no saved content, skipping`);
        }
      });

      // Set active tab
      const lastActiveTab = localStorage.getItem("activeTab");
      if (
        lastActiveTab &&
        document.querySelector(`.tab[data-tab="${lastActiveTab}"]`)
      ) {
        setActiveTab(lastActiveTab);
      } else if (document.querySelector(".tab")) {
        // If specified active tab doesn't exist, use the first available tab
        const firstTabId = document.querySelector(".tab").dataset.tab;
        setActiveTab(firstTabId);
      } else {
        // If no tabs were successfully loaded, create a new one
        addNewTab();
      }
    }

    // Load closed tabs
    closedTabs = JSON.parse(localStorage.getItem("closedTabs")) || [];
    
    // Store initial state after loading
    saveTabsStateNow();
  }

  function saveTabs() {
    // Clear any existing save timeout
    if (saveTimeout) {
      clearTimeout(saveTimeout);
    }
    
    // Set a new timeout to save tabs state
    saveTimeout = setTimeout(saveTabsStateNow, 100);
  }
  
  function saveTabsStateNow() {
    const tabIds = Array.from(document.querySelectorAll(".tab")).map(
      (tab) => tab.dataset.tab
    );
    
    console.log("Saving tabs to localStorage:", tabIds);
    
    // Only update if tabs have changed or first time saving
    const tabsJSON = JSON.stringify(tabIds);
    if (lastSavedTabsState !== tabsJSON) {
      localStorage.setItem("tabs", tabsJSON);
      lastSavedTabsState = tabsJSON;
      
      // Also save the active tab
      if (activeTab) {
        localStorage.setItem("activeTab", activeTab);
      }
    }
  }

  function saveClosedTabs() {
    localStorage.setItem("closedTabs", JSON.stringify(closedTabs));
  }

  function addNewTab(tabId = null, focusNew = true) {
    if (!tabId) {
      tabId = `tab${Date.now()}`;
    }

    // Create tab element
    const tab = document.createElement("div");
    tab.className = "tab";
    tab.dataset.tab = tabId;

    // Create tab content
    tab.innerHTML = `
            Tab ${document.querySelectorAll(".tab").length + 1}
            <button class="close-tab" title="Close Tab">
                <i class="fa-solid fa-xmark"></i>
            </button>
        `;

    // Create editor
    const editor = document.createElement("div");
    editor.className = "editor";
    editor.contentEditable = true;
    editor.dataset.tab = tabId;
    editor.style.fontSize = `${defaultFontSize}pt`;
    
    // Add CSS for code display
    editor.style.fontFamily = "'Montserrat', monospace";
    editor.style.whiteSpace = "pre-wrap";
    editor.style.wordWrap = "break-word";

    // Restore content if exists
    const savedContent = localStorage.getItem(tabId);
    if (savedContent) {
      editor.innerHTML = savedContent;
    } else {
      // If this is a new tab, immediately save empty content
      localStorage.setItem(tabId, "");
    }

    // Add to DOM
    tabsContainer.appendChild(tab);
    editorContainer.appendChild(editor);

    // Save tabs state
    saveTabs();

    // Set up event listeners
    setupTabEvents(tab, tabId);
    setupEditorEvents(editor, tabId);

    // Set as active if needed
    if (focusNew) {
      setActiveTab(tabId);
    }

    return { tab, editor };
  }

  function setupTabEvents(tab, tabId) {
    // Tab click
    tab.addEventListener("click", function (e) {
      if (e.target.closest(".close-tab")) return;
      setActiveTab(tabId);
    });

    // Close button
    const closeBtn = tab.querySelector(".close-tab");
    closeBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      closeTab(tabId);
    });

    // Add drag and drop functionality
    tab.setAttribute("draggable", "true");

    tab.addEventListener("dragstart", function (e) {
      e.dataTransfer.setData("text/plain", tabId);
      tab.classList.add("dragging");
    });

    tab.addEventListener("dragend", function () {
      tab.classList.remove("dragging");
    });

    tab.addEventListener("dragover", function (e) {
      e.preventDefault(); // Allow drop
    });

    tab.addEventListener("dragenter", function (e) {
      e.preventDefault();
      tab.classList.add("drag-over");
    });

    tab.addEventListener("dragleave", function () {
      tab.classList.remove("drag-over");
    });

    tab.addEventListener("drop", function (e) {
      e.preventDefault();
      tab.classList.remove("drag-over");

      const draggedTabId = e.dataTransfer.getData("text/plain");
      const draggedTab = document.querySelector(
        `.tab[data-tab="${draggedTabId}"]`
      );

      if (draggedTab && draggedTab !== tab) {
        // Reorder tabs
        const tabs = Array.from(document.querySelectorAll(".tab"));
        const draggedIndex = tabs.indexOf(draggedTab);
        const targetIndex = tabs.indexOf(tab);

        if (draggedIndex < targetIndex) {
          tabsContainer.insertBefore(draggedTab, tab.nextSibling);
        } else {
          tabsContainer.insertBefore(draggedTab, tab);
        }

        // Update tab numbers
        updateTabNumbers();

        // Save the new tab order
        saveTabs();
      }
    });
  }

  function setupEditorEvents(editor, tabId) {
    // Set CSS to preserve whitespace
    editor.style.whiteSpace = "pre-wrap";

    // Handle paste to preserve line breaks and show code correctly
    editor.addEventListener("paste", function (e) {
      e.preventDefault();
      const text = (e.clipboardData || window.clipboardData).getData("text/plain");

      // Process text to preserve line breaks properly
      // First convert all line breaks to a standard format
      let processedText = text.replace(/\r\n/g, "\n");
      
      // Escape HTML special characters to display code properly
      processedText = processedText.replace(/&/g, "&amp;")
                                  .replace(/</g, "&lt;")
                                  .replace(/>/g, "&gt;")
                                  .replace(/"/g, "&quot;")
                                  .replace(/'/g, "&#039;");
      
      // Then convert each line break to a proper HTML line break
      processedText = processedText.split("\n").map(line => {
        // Preserve all whitespace including indentation
        return line;
      }).join("<br>");

      // Insert the processed HTML
      document.execCommand("insertHTML", false, processedText);

      // Update counts after paste
      updateCounts(editor);
    });

    // Save content on input
    editor.addEventListener("input", function () {
      // Update word and character count
      updateCounts(editor);

      // Show saving status
      saveStatus.textContent = "Saving...";
      saveStatus.classList.add("saving");
      saveStatus.classList.remove("saved");

      // Clear previous timeout
      if (saveTimeout) clearTimeout(saveTimeout);

      // Set new timeout to save
      saveTimeout = setTimeout(function () {
        localStorage.setItem(tabId, editor.innerHTML);
        saveTabs(); // Also save tab state when content changes
        saveStatus.textContent = "All changes saved";
        saveStatus.classList.remove("saving");
        saveStatus.classList.add("saved");
      }, 1000);
    });

    // Ensure content is saved when editor loses focus
    editor.addEventListener("blur", function() {
      // Save content immediately
      localStorage.setItem(tabId, editor.innerHTML);
      saveTabs();
    });

    // Update format button states on selection change
    editor.addEventListener("mouseup", updateFormatButtons);
    editor.addEventListener("keyup", updateFormatButtons);

    // Handle keyboard shortcuts
    editor.addEventListener("keydown", function (e) {
      // Ctrl+B: Bold
      if (e.ctrlKey && e.key === "b") {
        e.preventDefault();
        document.execCommand("bold");
        updateFormatButtons();
      }
      // Ctrl+I: Italic
      else if (e.ctrlKey && e.key === "i") {
        e.preventDefault();
        document.execCommand("italic");
        updateFormatButtons();
      }
      // Ctrl+U: Underline
      else if (e.ctrlKey && e.key === "u") {
        e.preventDefault();
        document.execCommand("underline");
        updateFormatButtons();
      }
      // Ctrl+Z: Undo
      else if (e.ctrlKey && e.key === "z") {
        e.preventDefault();
        document.execCommand("undo");
        updateFormatButtons();
      }
      // Ctrl+Y: Redo
      else if (e.ctrlKey && e.key === "y") {
        e.preventDefault();
        document.execCommand("redo");
        updateFormatButtons();
      }
      // Alt+Plus: Increase font size
      else if (
        e.altKey &&
        (e.key === "+" || e.key === "=" || e.keyCode === 187)
      ) {
        e.preventDefault();
        updateFontSize(1);
      }
      // Alt+Minus: Decrease font size
      else if (e.altKey && (e.key === "-" || e.keyCode === 189)) {
        e.preventDefault();
        updateFontSize(-1);
      }
      // Tab key handling for code indentation
      else if (e.key === "Tab") {
        e.preventDefault();
        document.execCommand("insertHTML", false, "    "); // Insert 4 spaces for tab
      }
    });

    // Initial count update
    updateCounts(editor);
  }

  function setActiveTab(tabId) {
    // Remove active class from all tabs
    document
      .querySelectorAll(".tab")
      .forEach((t) => t.classList.remove("active"));

    // Hide all editors
    document
      .querySelectorAll(".editor")
      .forEach((e) => (e.style.display = "none"));

    // Find active tab and editor
    const activeTabElement = document.querySelector(
      `.tab[data-tab="${tabId}"]`
    );
    const activeEditor = document.querySelector(`.editor[data-tab="${tabId}"]`);

    if (activeTabElement && activeEditor) {
      // Set active tab
      activeTabElement.classList.add("active");
      activeEditor.style.display = "block";
      activeTab = tabId;

      // Save active tab
      localStorage.setItem("activeTab", tabId);

      // Update counts
      updateCounts(activeEditor);

      // Update format buttons
      updateFormatButtons();

      // Focus editor
      activeEditor.focus();

      // Scroll tab into view
      activeTabElement.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
        inline: "center",
      });
    }
  }

  function closeTab(tabId) {
    const tabToClose = document.querySelector(`.tab[data-tab="${tabId}"]`);
    const editorToClose = document.querySelector(
      `.editor[data-tab="${tabId}"]`
    );

    if (!tabToClose || !editorToClose) return;

    // Confirm before closing
    if (!confirm("Are you sure you want to close this tab?")) return;

    // Get tab content for undo
    const tabContent = editorToClose.innerHTML;

    // Add to closed tabs
    closedTabs.unshift({
      id: tabId,
      content: tabContent,
    });

    // Limit closed tabs to 10
    if (closedTabs.length > 10) closedTabs.pop();

    // Save closed tabs
    saveClosedTabs();

    // Find next tab to activate
    const tabs = Array.from(document.querySelectorAll(".tab"));
    const currentIndex = tabs.indexOf(tabToClose);
    let nextTabId = null;

    if (tabToClose.classList.contains("active")) {
      if (currentIndex > 0) {
        // Go to previous tab
        nextTabId = tabs[currentIndex - 1].dataset.tab;
      } else if (tabs.length > 1) {
        // Go to next tab
        nextTabId = tabs[1].dataset.tab;
      }
    }

    // Remove tab and editor
    tabToClose.remove();
    editorToClose.remove();

    // Update tab numbers after removing a tab
    updateTabNumbers();

    // Update tabs - save immediately
    saveTabsStateNow();

    // Set active tab or create new one if none left
    if (nextTabId) {
      setActiveTab(nextTabId);
    } else if (document.querySelectorAll(".tab").length === 0) {
      addNewTab();
    }

    // Show notification
    showNotification("Tab closed");
  }

  // New function to update tab numbers
  function updateTabNumbers() {
    const tabs = Array.from(document.querySelectorAll(".tab"));

    tabs.forEach((tab, index) => {
      // Update tab number text
      const tabNumber = index + 1;

      // Find the close button to preserve it
      const closeButton = tab.querySelector(".close-tab");

      // Update the tab content with new number
      tab.innerHTML = `Tab ${tabNumber}`;

      // Re-append the close button
      tab.appendChild(closeButton);
    });
  }

  function restoreClosedTab() {
    if (closedTabs.length === 0) {
      showNotification("No closed tabs to restore", "warning");
      return false;
    }

    const lastClosed = closedTabs.shift();

    // Create new tab with same ID
    const { editor } = addNewTab(lastClosed.id);

    // Restore content
    editor.innerHTML = lastClosed.content;
    localStorage.setItem(lastClosed.id, lastClosed.content);

    // Update closed tabs
    saveClosedTabs();

    // Update counts
    updateCounts(editor);

    // Show notification
    showNotification("Tab restored");

    // Close mobile panel if open
    closeMobilePanel();

    return true;
  }

  // Text formatting functions
  function applyCommand(command, value = null) {
    document.execCommand(command, false, value);

    // Update format buttons
    updateFormatButtons();

    // Focus back on editor
    if (activeTab) {
      const activeEditor = document.querySelector(
        `.editor[data-tab="${activeTab}"]`
      );
      if (activeEditor) activeEditor.focus();
    }
  }

  function updateFormatButtons() {
    // Check if any text is selected
    const selection = window.getSelection();
    const hasSelection = selection.toString().length > 0;

    // Get format states
    const isBold = document.queryCommandState("bold");
    const isItalic = document.queryCommandState("italic");
    const isUnderline = document.queryCommandState("underline");
    const isStrikethrough = document.queryCommandState("strikethrough");
    const isAlignLeft = document.queryCommandState("justifyLeft");
    const isAlignCenter = document.queryCommandState("justifyCenter");
    const isAlignRight = document.queryCommandState("justifyRight");
    const isList = document.queryCommandState("insertUnorderedList");
    const isOrderedList = document.queryCommandState("insertOrderedList");

    // Update button states
    formatButtons.bold.classList.toggle("active", isBold);
    formatButtons.italic.classList.toggle("active", isItalic);
    formatButtons.underline.classList.toggle("active", isUnderline);
    formatButtons.strikethrough.classList.toggle("active", isStrikethrough);
    formatButtons.alignLeft.classList.toggle("active", isAlignLeft);
    formatButtons.alignCenter.classList.toggle("active", isAlignCenter);
    formatButtons.alignRight.classList.toggle("active", isAlignRight);
    formatButtons.list.classList.toggle("active", isList);
    formatButtons.orderedList.classList.toggle("active", isOrderedList);
  }

  // Font size management
  function updateFontSize(change) {
    if (!activeTab) return;
    
    const activeEditor = document.querySelector(`.editor[data-tab="${activeTab}"]`);
    if (!activeEditor) return;
    
    // Update font size
    defaultFontSize = Math.max(8, Math.min(72, defaultFontSize + change));
    activeEditor.style.fontSize = `${defaultFontSize}pt`;
    
    // Update display
    currentFontSize.textContent = `${defaultFontSize}pt`;
    desktopCurrentFontSize.textContent = `${defaultFontSize}pt`;
    
    // Save preference
    localStorage.setItem('fontSize', defaultFontSize);
    
    // Show notification
    showNotification(`Font size: ${defaultFontSize}pt`);
  }

  // Word and character count
  function updateCounts(editor) {
    if (!editor) return;

    // Get the HTML content
    const htmlContent = editor.innerHTML;

    // Check if editor is effectively empty
    const isEmpty =
      htmlContent === "" ||
      htmlContent === "<br>" ||
      htmlContent.replace(/\s|&nbsp;|<div>|<\/div>|<p>|<\/p>|<br>/g, "") === "";

    if (isEmpty) {
      // If empty, reset counts and show placeholder
      document.getElementById("wordCount").textContent = "0";
      document.getElementById("charCount").textContent = "0";
      document.getElementById("lineCount").textContent = "0";

      // Force empty state for placeholder
      if (htmlContent !== "") {
        editor.innerHTML = "";
      }
      return;
    }

    // Get text content for non-empty editor
    const text = editor.innerText || "";

    // Count characters (excluding whitespace)
    const charsWithoutSpaces = text.replace(/\s/g, "").length;

    // Count characters (including whitespace)
    const charsWithSpaces = text.length;

    // Count words more accurately
    // This regex matches words better by handling punctuation and special cases
    const wordMatches = text.trim().match(/\b[\w''-]+\b/g);
    const words = wordMatches ? wordMatches.length : 0;

    // Count lines more accurately
    // Create a temporary div to measure actual rendered lines
    const tempDiv = document.createElement("div");
    tempDiv.style.position = "absolute";
    tempDiv.style.visibility = "hidden";
    tempDiv.style.width = editor.clientWidth + "px";
    tempDiv.style.fontSize = window.getComputedStyle(editor).fontSize;
    tempDiv.style.fontFamily = window.getComputedStyle(editor).fontFamily;
    tempDiv.style.lineHeight = window.getComputedStyle(editor).lineHeight;
    tempDiv.style.whiteSpace = "pre-wrap";
    tempDiv.style.wordWrap = "break-word";
    tempDiv.innerHTML = htmlContent;
    document.body.appendChild(tempDiv);

    // Get the height of the content and line height to calculate lines
    const contentHeight = tempDiv.offsetHeight;
    const lineHeight = parseInt(window.getComputedStyle(tempDiv).lineHeight);

    // Calculate lines based on height if we have a valid line height
    let lines;
    if (!isNaN(lineHeight) && lineHeight > 0) {
      lines = Math.ceil(contentHeight / lineHeight);
    } else {
      // Fallback to counting <br> tags and block elements
      const brCount = (htmlContent.match(/<br\s*\/?>/gi) || []).length;
      const divCount = (htmlContent.match(/<div/gi) || []).length;
      const pCount = (htmlContent.match(/<p/gi) || []).length;
      const newlineCount = (text.match(/\n/g) || []).length;

      lines = Math.max(1, brCount + 1, divCount, pCount, newlineCount + 1);
    }

    // Clean up
    document.body.removeChild(tempDiv);

    // Update display
    document.getElementById("wordCount").textContent = words;
    document.getElementById("charCount").textContent = charsWithSpaces;
    document.getElementById("lineCount").textContent = lines;
  }

  // File operations
  function saveAsTxt() {
    if (!activeTab) {
      showNotification("No active document to save", "warning");
      return;
    }

    const activeEditor = document.querySelector(
      `.editor[data-tab="${activeTab}"]`
    );
    if (!activeEditor) return;

    // Get only the plain text content
    const plainText = activeEditor.innerText;

    // Create file name with formatted date (DD MMM YYYY)
    const date = new Date();
    const day = date.getDate().toString().padStart(2, "0");
    const month = date.toLocaleString("en-US", { month: "short" });
    const year = date.getFullYear();
    const formattedDate = `${day} ${month} ${year}`;
    const fileName = `Word Note_${formattedDate}.txt`;

    // Create download with just the plain text
    const blob = new Blob([plainText], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;

    // Trigger download
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    // Clean up
    URL.revokeObjectURL(url);

    // Show notification
    showNotification("Document saved as TXT");

    // Close mobile panel if open
    closeMobilePanel();
}

  // Function to process imported file content
  function processImportedFile(file) {
    // Check if there's an active tab
    if (!activeTab) {
      showNotification("No active tab to import into", "warning");
      return;
    }

    if (!file) return;

    const reader = new FileReader();

    reader.onload = function (e) {
      const content = e.target.result;

      // Get the active editor
      const activeEditor = document.querySelector(
        `.editor[data-tab="${activeTab}"]`
      );
      if (!activeEditor) {
        showNotification("Error finding active editor", "error");
        return;
      }

      // Check if this is our special format
      const htmlStartMarker = "##WORDNOTE_HTML_BEGIN##";
      const htmlEndMarker = "##WORDNOTE_HTML_END##";

      let htmlContent;

      if (
        content.includes(htmlStartMarker) &&
        content.includes(htmlEndMarker)
      ) {
        // Extract HTML content
        const startIndex =
          content.indexOf(htmlStartMarker) + htmlStartMarker.length;
        const endIndex = content.indexOf(htmlEndMarker);
        htmlContent = content.substring(startIndex, endIndex).trim();
      } else {
        // Process text to preserve line breaks properly
        // First normalize all line breaks to \n
        const normalizedContent = content.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
        
        // Escape HTML special characters to display code properly
        const escapedContent = normalizedContent.replace(/&/g, "&amp;")
                                             .replace(/</g, "&lt;")
                                             .replace(/>/g, "&gt;")
                                             .replace(/"/g, "&quot;")
                                             .replace(/'/g, "&#039;");
        
        // Split by line breaks and convert to HTML
        // We don't join with <br> directly to avoid doubling line breaks
        const paragraphs = escapedContent.split(/\n\n+/);
        
        // Process each paragraph
        htmlContent = paragraphs.map(paragraph => {
          // Handle single line breaks within paragraphs
          const lines = paragraph.split(/\n/);
          if (lines.length === 1) {
            return `<div>${lines[0]}</div>`;
          } else {
            return `<div>${lines.join("<br>")}</div>`;
          }
        }).join("<div><br></div>");
      }

      // Confirm before replacing content
      if (activeEditor.innerHTML.trim() !== "") {
        if (!confirm("This will replace the current content. Continue?")) {
          return;
        }
      }

      // Set content in the active editor
      activeEditor.innerHTML = htmlContent;

      // Save content
      localStorage.setItem(activeTab, htmlContent);

      // Update counts
      updateCounts(activeEditor);

      // Show notification
      showNotification("Document imported successfully");

      // Close mobile panel if open
      closeMobilePanel();
    };

    reader.readAsText(file);
  }

  // Import text file via click
  function importTxt() {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".txt";

    input.addEventListener("change", function (e) {
      const file = e.target.files[0];
      processImportedFile(file);
    });

    input.click();
  }

  // Set up drag and drop for import buttons
  function setupDragAndDrop(element) {
    // Prevent default behaviors for all drag events
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
      element.addEventListener(eventName, preventDefaults, false);
    });

    // Add visual feedback
    ['dragenter', 'dragover'].forEach(eventName => {
      element.addEventListener(eventName, function() {
        element.classList.add('drag-over');
      }, false);
    });

    ['dragleave', 'drop'].forEach(eventName => {
      element.addEventListener(eventName, function() {
        element.classList.remove('drag-over');
      }, false);
    });

    // Handle drop event
    element.addEventListener('drop', function(e) {
      const file = e.dataTransfer.files[0];
      if (file && file.type === 'text/plain') {
        processImportedFile(file);
      } else {
        showNotification("Please drag a .txt file", "warning");
      }
    }, false);
    
    // Helper function to prevent default events
    function preventDefaults(e) {
      e.preventDefault();
      e.stopPropagation();
    }
  }

  function saveAsPdf() {
    if (!activeTab) {
      showNotification("No active document to save", "warning");
      return;
    }

    const activeEditor = document.querySelector(
      `.editor[data-tab="${activeTab}"]`
    );
    if (!activeEditor) return;

    try {
      const { jsPDF } = window.jspdf;
      const doc = new jsPDF();

      // Get content
      const content = activeEditor.innerText;

      // Create file name with formatted date (DD MMM YYYY)
      const date = new Date();
      const day = date.getDate().toString().padStart(2, "0");
      const month = date.toLocaleString("en-US", { month: "short" });
      const year = date.getFullYear();
      const formattedDate = `${day} ${month} ${year}`;
      const fileName = `Word PDF_${formattedDate}.pdf`;

      // PDF settings
      const margin = 15;
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const contentWidth = pageWidth - margin * 2;

      // Add content
      doc.setFont("helvetica");
      doc.setFontSize(12);

      const splitText = doc.splitTextToSize(content, contentWidth);
      let y = margin;

      splitText.forEach((line) => {
        // Check if we need a new page
        if (y > pageHeight - margin) {
          doc.addPage();
          y = margin;
        }

        doc.text(line, margin, y);
        y += 7; // Line height
      });

      // Save PDF
      doc.save(fileName);

      // Show notification
      showNotification("Document saved as PDF");

      // Close mobile panel if open
      closeMobilePanel();
    } catch (error) {
      console.error("PDF generation error:", error);
      showNotification("Error creating PDF", "error");
    }
  }

  function clearDocument() {
    if (!activeTab) {
      showNotification("No active document to clear", "warning");
      return;
    }

    const activeEditor = document.querySelector(
      `.editor[data-tab="${activeTab}"]`
    );
    if (!activeEditor) return;

    // Confirm before clearing
    if (
      !confirm(
        "Are you sure you want to clear this document? This cannot be undone."
      )
    )
      return;

    // Properly clear content (completely empty)
    activeEditor.innerHTML = "";

    // Save empty content
    localStorage.setItem(activeTab, "");

    // Update counts
    updateCounts(activeEditor);

    // Focus editor
    activeEditor.focus();

    // Show notification
    showNotification("Document cleared");

    // Close mobile panel if open
    closeMobilePanel();
  }

  // Tab Transfer Functions with Firebase
  function openTransferTabModal() {
    // Reset the modal state
    generatedCodeDisplay.style.display = "none";
    codeInput.value = "";

    // Show the modal
    transferTabModal.style.display = "flex";

    // Close mobile panel if open
    closeMobilePanel();
  }

  function closeTransferTabModal() {
    transferTabModal.style.display = "none";
  }

  // Generate a transfer code and save to Firebase
  async function generateTransferCode() {
    if (!activeTab) {
      showNotification("No active tab to transfer", "warning");
      return;
    }

    const activeEditor = document.querySelector(`.editor[data-tab="${activeTab}"]`);
    if (!activeEditor) return;

    // Generate a random 4-digit code
    const code = Math.floor(1000 + Math.random() * 9000).toString();

    // Get the tab content
    const tabContent = activeEditor.innerHTML;

    // Get the tab name
    const tabElement = document.querySelector(`.tab[data-tab="${activeTab}"]`);
    const tabName = tabElement ? tabElement.textContent.trim() : `Tab`;

    // Calculate expiry time (15 minutes from now)
    const now = new Date();
    const expiryTime = new Date(now.getTime() + 15 * 60000); // 15 minutes

    try {
      // Create the transfer data
      const transferData = {
        content: tabContent,
        name: tabName,
        timestamp: serverTimestamp(),
        expiresAt: Timestamp.fromDate(expiryTime)
      };

      // Save to Firestore
      const transferRef = doc(db, "transfers", code);
      await setDoc(transferRef, transferData);

      // Display the code
      transferCode.textContent = code;
      generatedCodeDisplay.style.display = "block";

      // Show notification
      showNotification("Transfer code generated");
    } catch (error) {
      console.error("Error saving transfer data:", error);
      showNotification("Error generating transfer code", "error");
    }
  }

  function copyTransferCode() {
    const code = transferCode.textContent;
    if (!code) return;

    navigator.clipboard
      .writeText(code)
      .then(() => {
        showNotification("Code copied to clipboard");
      })
      .catch((err) => {
        console.error("Could not copy text: ", err);
        showNotification("Failed to copy code", "error");
      });
  }

  async function receiveTab() {
    const code = codeInput.value.trim();

    if (!code || code.length !== 4 || !/^\d{4}$/.test(code)) {
      showNotification("Please enter a valid 4-digit code", "warning");
      return;
    }

    try {
      // Fetch the transfer data from Firestore
      const transferRef = doc(db, "transfers", code);
      const docSnap = await getDoc(transferRef);

      if (docSnap.exists()) {
        const transferData = docSnap.data();

        // Check if the code is expired
        const now = new Date();
        const expiryTime = transferData.expiresAt.toDate();
        
        if (now > expiryTime) {
          // Delete expired document
          await deleteDoc(transferRef);
          showNotification("This transfer code has expired", "warning");
          return;
        }

        // Create a new tab with the transferred content
        const newTabId = `tab${Date.now()}`;
        const { editor } = addNewTab(newTabId);

        // Set the content
        editor.innerHTML = transferData.content;

        // Save to localStorage
        localStorage.setItem(newTabId, transferData.content);

        // Update counts
        updateCounts(editor);

        // Close the modal
        closeTransferTabModal();

        // Show notification
        showNotification("Tab received successfully");
      } else {
        showNotification("Invalid transfer code", "warning");
      }
    } catch (error) {
      console.error("Error receiving tab:", error);
      showNotification("Error receiving tab", "error");
    }
  }

  // Notification system
  function showNotification(message, type = "success") {
    // Set message
    notification.textContent = message;

    // Set type-based styling
    notification.className = "notification";
    notification.classList.add(type);

    // Show notification
    notification.classList.add("show");

    // Hide after 3 seconds
    setTimeout(() => {
      notification.classList.remove("show");
    }, 3000);
  }

  // Event listeners
  function setupEventListeners() {
    // Mobile menu
    mobileMenuBtn.addEventListener("click", openMobilePanel);
    closePanelBtn.addEventListener("click", closeMobilePanel);
    overlay.addEventListener("click", closeMobilePanel);

    // Sidebar toggle
    toggleSidebarBtn.addEventListener("click", function () {
      if (window.innerWidth <= 768) {
        sidebar.classList.toggle("expanded");
      } else {
        sidebar.classList.toggle("collapsed");
      }
    });

    // New tab buttons
    newTabBtn.addEventListener("click", () => {
      addNewTab();
      closeMobilePanel();
    });
    desktopNewTabBtn.addEventListener("click", () => addNewTab());
    addTabBtn.addEventListener("click", () => addNewTab());

    // Restore tab
    restoreTabBtn.addEventListener("click", restoreClosedTab);
    desktopRestoreTabBtn.addEventListener("click", restoreClosedTab);

    // Clear document
    clearBtn.addEventListener("click", clearDocument);
    desktopClearBtn.addEventListener("click", clearDocument);

    // Save and import
    saveBtn.addEventListener("click", saveAsTxt);
    desktopSaveBtn.addEventListener("click", saveAsTxt);
    importBtn.addEventListener("click", importTxt);
    desktopImportBtn.addEventListener("click", importTxt);
    
    // Add drag and drop functionality to import buttons
    setupDragAndDrop(importBtn);
    setupDragAndDrop(desktopImportBtn);
    
    // Add visual cue to import buttons to show they support drag and drop
    importBtn.setAttribute("title", "Click or drag and drop a .txt file");
    desktopImportBtn.setAttribute("title", "Click or drag and drop a .txt file");
    
    // Add CSS for drag over effect
    const style = document.createElement('style');
    style.textContent = `
      .panel-btn.drag-over, .sidebar-btn.drag-over {
        background-color: rgba(0, 123, 255, 0.2);
        border: 2px dashed #007bff;
      }
    `;
    document.head.appendChild(style);
    
    savePdfBtn.addEventListener("click", saveAsPdf);
    desktopSavePdfBtn.addEventListener("click", saveAsPdf);

    // Transfer tab
    transferTabBtn.addEventListener("click", openTransferTabModal);
    desktopTransferTabBtn.addEventListener("click", openTransferTabModal);
    closeTransferModalBtn.addEventListener("click", closeTransferTabModal);
    generateCodeBtn.addEventListener("click", generateTransferCode);
    copyCodeBtn.addEventListener("click", copyTransferCode);
    receiveTabBtn.addEventListener("click", receiveTab);

    // Theme toggle
    themeToggleBtn.addEventListener("click", () => {
      toggleTheme();
      closeMobilePanel();
    });
    desktopThemeToggleBtn.addEventListener("click", toggleTheme);

    // Font size controls
    increaseFontBtn.addEventListener('click', (event) => {
      event.stopPropagation(); // Prevent event from bubbling up
      event.preventDefault(); // Prevent default behavior
      updateFontSize(1);
    });

    decreaseFontBtn.addEventListener('click', (event) => {
      event.stopPropagation(); // Prevent event from bubbling up
      event.preventDefault(); // Prevent default behavior
      updateFontSize(-1);
    });

    desktopIncreaseFontBtn.addEventListener('click', (event) => {
      event.preventDefault(); // Prevent default behavior
      updateFontSize(1);
    });

    desktopDecreaseFontBtn.addEventListener('click', (event) => {
      event.preventDefault(); // Prevent default behavior
      updateFontSize(-1);
    });

    // Load saved font size
    const savedFontSize = localStorage.getItem("fontSize");
    if (savedFontSize) {
      defaultFontSize = parseInt(savedFontSize);
      currentFontSize.textContent = `${defaultFontSize}pt`;
      desktopCurrentFontSize.textContent = `${defaultFontSize}pt`;
    }

    // Modal controls
    showShortcutsBtn.addEventListener("click", function () {
      shortcutsModal.style.display = "flex";
      closeMobilePanel();
    });

    desktopShowShortcutsBtn.addEventListener("click", function () {
      shortcutsModal.style.display = "flex";
    });

    closeModalBtn.addEventListener("click", function () {
      shortcutsModal.style.display = "none";
    });

    shortcutsModal.addEventListener("click", function (e) {
      if (e.target === shortcutsModal) {
        shortcutsModal.style.display = "none";
      }
    });

    transferTabModal.addEventListener("click", function (e) {
      if (e.target === transferTabModal) {
        closeTransferTabModal();
      }
    });

    // Enter key in code input
    codeInput.addEventListener("keydown", function (e) {
      if (e.key === "Enter") {
        receiveTab();
      }
    });

    // Input validation for code input (numbers only)
    codeInput.addEventListener("input", function () {
      this.value = this.value.replace(/[^0-9]/g, "").substring(0, 4);
    });

    // Global keyboard shortcuts
    document.addEventListener("keydown", function (e) {
      // Alt+T: New tab
      if (e.altKey && e.key === "t") {
        e.preventDefault();
        addNewTab();
      }
      // Alt+W: Close tab
      else if (e.altKey && e.key === "w") {
        e.preventDefault();
        if (activeTab) closeTab(activeTab);
      }
      // Alt+Shift+T: Restore tab
      else if (e.altKey && e.shiftKey && e.key === "T") {
        e.preventDefault();
        restoreClosedTab();
      }
      // Alt+Plus: Increase font size (global shortcut)
      else if (
        e.altKey &&
        (e.key === "+" || e.key === "=" || e.keyCode === 187)
      ) {
        e.preventDefault();
        updateFontSize(1);
      }
      // Alt+Minus: Decrease font size (global shortcut)
      else if (e.altKey && (e.key === "-" || e.keyCode === 189)) {
        e.preventDefault();
        updateFontSize(-1);
      }
      // Escape: Close modal or mobile panel
      else if (e.key === "Escape") {
        if (shortcutsModal.style.display === "flex") {
          shortcutsModal.style.display = "none";
        } else if (transferTabModal.style.display === "flex") {
          closeTransferTabModal();
        } else if (mobileSidePanel.classList.contains("open")) {
          closeMobilePanel();
        }
      }
    });

    // Horizontal scrolling for tabs
    tabsContainer.addEventListener("wheel", function (e) {
      if (e.deltaY !== 0) {
        e.preventDefault();
        this.scrollLeft += e.deltaY;
      }
    });

    // Window resize handler
    window.addEventListener("resize", function () {
      if (window.innerWidth <= 768) {
        sidebar.classList.remove("collapsed");
        if (sidebar.classList.contains("expanded")) {
          sidebar.classList.remove("expanded");
        }
        // Close mobile panel if window is resized
        closeMobilePanel();
      } else if (window.innerWidth <= 992) {
        sidebar.classList.add("collapsed");
        sidebar.classList.remove("expanded");
      }
    });

    // Force save tabs when window is about to unload
    window.addEventListener("beforeunload", function() {
      // Save all tabs and their content immediately
      saveTabsStateNow();
      
      // Also save any unsaved content in the active editor
      if (activeTab) {
        const activeEditor = document.querySelector(`.editor[data-tab="${activeTab}"]`);
        if (activeEditor) {
          localStorage.setItem(activeTab, activeEditor.innerHTML);
        }
      }
    });
    
    // Also save when user switches tabs or minimizes window
    document.addEventListener('visibilitychange', function() {
      if (document.visibilityState === 'hidden') {
        // Save all tabs and their content immediately
        saveTabsStateNow();
        
        // Also save any unsaved content in the active editor
        if (activeTab) {
          const activeEditor = document.querySelector(`.editor[data-tab="${activeTab}"]`);
          if (activeEditor) {
            localStorage.setItem(activeTab, activeEditor.innerHTML);
          }
        }
      }
    });
  }

  // Text formatting functions exposed to global scope
  window.boldText = function () {
    applyCommand("bold");
  };

  window.italicText = function () {
    applyCommand("italic");
  };

  window.underlineText = function () {
    applyCommand("underline");
  };

  window.strikethroughText = function () {
    applyCommand("strikethrough");
  };

  window.alignLeft = function () {
    applyCommand("justifyLeft");
  };

  window.alignCenter = function () {
    applyCommand("justifyCenter");
  };

  window.alignRight = function () {
    applyCommand("justifyRight");
  };

  window.insertList = function () {
    applyCommand("insertUnorderedList");
  };

  window.insertOrderedList = function () {
    applyCommand("insertOrderedList");
  };

  window.undoAction = function () {
    applyCommand("undo");
  };

  window.redoAction = function () {
    applyCommand("redo");
  };

  window.changeTextColor = function (color) {
    applyCommand("foreColor", color);
  };

  // Initialize the app
  initApp();
});