document.addEventListener('DOMContentLoaded', () => {

    // ==========================================================================
    // CONFIGURATION
    // ==========================================================================
    const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbzGCbhZQGPd7av3d8Fd0dgQ3G3dah8-dC08jQcZT61-Ft2H1Qgy5vc9t-V3j-lnGSB78g/exec";
    const RECORDS_PER_PAGE = 20;
    const REFRESH_INTERVAL_MS = 30000; // 30 seconds

    // ==========================================================================
    // STATE
    // ==========================================================================
    let allRecords = [];
    let filteredRecords = [];
    let currentPage = 1;
    let isFetching = false;
    let autoRefreshTimer = null;

    // DOM Elements
    const liveStatusDot = document.querySelector('.status-dot');
    const liveStatusText = document.querySelector('.status-text');

    const tbody = document.getElementById('cards-grid-container');
    const tableEl = document.getElementById('cards-wrapper');

    const loadingState = document.getElementById('loading-state');
    const errorState = document.getElementById('error-state');
    const emptyState = document.getElementById('empty-state');

    // Stats
    const statTotal = document.getElementById('stat-total');
    const statMale = document.getElementById('stat-male');
    const statFemale = document.getElementById('stat-female');
    const statAdults = document.getElementById('stat-adults');
    const statKids = document.getElementById('stat-kids');

    // Filters
    const searchInput = document.getElementById('search-input');
    const filterGender = document.getElementById('filter-gender');
    const filterEducation = document.getElementById('filter-education');
    const filterCourse = document.getElementById('filter-course');
    const clearFiltersBtn = document.getElementById('clear-filters-btn');

    // Pagination
    const pagination = document.getElementById('pagination');
    const pageInfo = document.getElementById('page-info');
    const pageNumbersContainer = document.getElementById('page-numbers');
    const prevBtn = document.getElementById('prev-page-btn');
    const nextBtn = document.getElementById('next-page-btn');

    // Actions
    const refreshBtn = document.getElementById('refresh-btn');
    const exportCsvBtn = document.getElementById('export-csv-btn');
    const retryBtn = document.getElementById('retry-btn');

    // ==========================================================================
    // INIT & FETCH DATA
    // ==========================================================================
    const init = () => {
        animatePageLoad();
        fetchData();
        startAutoRefresh();
    };

    const startAutoRefresh = () => {
        if (autoRefreshTimer) clearInterval(autoRefreshTimer);
        autoRefreshTimer = setInterval(() => {
            fetchData(true); // true = silent refresh (no big loading skeleton)
        }, REFRESH_INTERVAL_MS);
    };

    const fetchData = async (silent = false) => {
        if (isFetching) return;
        isFetching = true;

        if (!silent) {
            showLoadingState();
        } else {
            // Pulse the dot to show background sync
            liveStatusDot.classList.add('pulsing');
            liveStatusText.textContent = "Syncing...";
        }

        try {
            // Fetch configuration ensures redirects are followed.
            // Google Apps Script redirects GET requests to a content domain that supports CORS.
            const response = await fetch(SCRIPT_URL, {
                method: 'GET',
                redirect: 'follow'
            });

            // If the response is not ok (e.g. 404, 500)
            if (!response.ok) {
                throw new Error(`HTTP Error: ${response.status}`);
            }

            // Read the JSON response
            const result = await response.json();

            if (result.status === "success") {
                allRecords = result.data || [];
                applyFilters();
                updateStats();

                // Update connected status
                liveStatusDot.classList.remove('error');
                liveStatusDot.classList.add('pulsing');
                liveStatusText.textContent = "Connected";

                if (silent) {
                    setTimeout(() => liveStatusDot.classList.remove('pulsing'), 2000);
                }
            } else {
                throw new Error(result.message || "Unknown error from server");
            }
        } catch (error) {
            console.error("Failed to fetch records. This can happen if the Google Apps Script is not deployed as 'Anyone', or if CORS is failing:", error);
            if (!silent) {
                showErrorState();
            }
            liveStatusDot.classList.add('error');
            liveStatusDot.classList.remove('pulsing');
            liveStatusText.textContent = "Disconnected";
        } finally {
            isFetching = false;
        }
    };

    // ==========================================================================
    // FILTERING & SEARCH
    // ==========================================================================
    const applyFilters = () => {
        const searchTerm = searchInput.value.toLowerCase();
        const genderVal = filterGender.value;
        const eduVal = filterEducation.value;
        const courseVal = filterCourse.value;

        filteredRecords = allRecords.filter(record => {
            // Search across multiple fields
            const searchStr = `${record.studentName} ${record.parentName} ${record.phoneNumber} ${record.courseSelection}`.toLowerCase();
            const matchesSearch = searchStr.includes(searchTerm);

            // Match Select Dropdowns
            const matchesGender = genderVal === "All" || record.gender === genderVal;
            const matchesEdu = eduVal === "All" || record.educationLevel === eduVal;
            const matchesCourse = courseVal === "All" || record.courseSelection === courseVal;

            return matchesSearch && matchesGender && matchesEdu && matchesCourse;
        });

        currentPage = 1; // Reset to page 1 on filter
        renderTable();
    };

    // ==========================================================================
    // RENDER TABLE
    // ==========================================================================
    const renderTable = () => {
        hideAllStates();

        if (filteredRecords.length === 0) {
            emptyState.style.display = 'flex';
            return;
        }

        tableEl.style.display = 'block';
        pagination.style.display = 'flex';

        const startIndex = (currentPage - 1) * RECORDS_PER_PAGE;
        const endIndex = startIndex + RECORDS_PER_PAGE;
        const paginatedRecords = filteredRecords.slice(startIndex, endIndex);

        tbody.innerHTML = '';

        paginatedRecords.forEach(record => {
            const card = document.createElement('div');
            card.className = 'student-card';
            card.innerHTML = `
                <div class="card-header">
                    <h3 class="card-name">👤 ${record.studentName}</h3>
                    <p class="card-subtitle">Student Registration</p>
                </div>
                <div class="card-body">
                    <div class="card-row"><span class="card-icon">👨</span> <span class="card-label">Parent:</span> <span class="card-value">${record.parentName}</span></div>
                    <div class="card-row"><span class="card-icon">📞</span> <span class="card-label">Phone:</span> <span class="card-value">Check Sheet</span></div>
                    <div class="card-row"><span class="card-icon">💬</span> <span class="card-label">WhatsApp:</span> <span class="card-value">Check Sheet</span></div>
                    <div class="card-row"><span class="card-icon">📧</span> <span class="card-label">Email:</span> <span class="card-value">${record.email ? record.email : '-'}</span></div>
                    <div class="card-row"><span class="card-icon">🎂</span> <span class="card-label">Age:</span> <span class="badge badge-age">${record.age}</span></div>
                    <div class="card-row"><span class="card-icon">🎓</span> <span class="card-label">Education:</span> <span class="badge badge-edu">${record.educationLevel}</span></div>
                </div>
                <div class="card-badges">
                    <span class="badge badge-gender badge-${record.gender ? record.gender.toLowerCase() : 'none'}">🚻 ${record.gender}</span>
                    <span class="badge badge-course">📚 ${record.courseSelection}</span>
                </div>
                <div class="card-footer">
                    <div class="card-date">📅 ${record.submissionDate || '-'}</div>
                    <div class="card-time">🕒 ${record.submissionTime || '-'}</div>
                </div>
            `;
            tbody.appendChild(card);
        });

        // Small GSAP fade up for rows
        gsap.fromTo(tbody.children,
            { opacity: 0, y: 10 },
            { opacity: 1, y: 0, duration: 0.3, stagger: 0.05, ease: "power2.out" }
        );

        updatePaginationUI(startIndex, endIndex);
    };

    // ==========================================================================
    // PAGINATION
    // ==========================================================================
    const updatePaginationUI = (startIndex, endIndex) => {
        const total = filteredRecords.length;
        const totalPages = Math.ceil(total / RECORDS_PER_PAGE);
        const actualEndIndex = Math.min(endIndex, total);

        pageInfo.textContent = `Showing ${total === 0 ? 0 : startIndex + 1}-${actualEndIndex} of ${total}`;

        prevBtn.disabled = currentPage === 1;
        nextBtn.disabled = currentPage === totalPages || totalPages === 0;

        // Build page numbers (Max 5 buttons shown)
        pageNumbersContainer.innerHTML = '';

        let startPage = Math.max(1, currentPage - 2);
        let endPage = Math.min(totalPages, startPage + 4);
        if (endPage - startPage < 4) {
            startPage = Math.max(1, endPage - 4);
        }

        for (let i = startPage; i <= endPage; i++) {
            const btn = document.createElement('button');
            btn.className = `page-number ${i === currentPage ? 'active' : ''}`;
            btn.textContent = i;
            btn.addEventListener('click', () => {
                currentPage = i;
                renderTable();
            });
            pageNumbersContainer.appendChild(btn);
        }
    };

    prevBtn.addEventListener('click', () => {
        if (currentPage > 1) {
            currentPage--;
            renderTable();
        }
    });

    nextBtn.addEventListener('click', () => {
        const totalPages = Math.ceil(filteredRecords.length / RECORDS_PER_PAGE);
        if (currentPage < totalPages) {
            currentPage++;
            renderTable();
        }
    });

    // ==========================================================================
    // STATISTICS
    // ==========================================================================
    const updateStats = () => {
        let males = 0, females = 0, adults = 0, kids = 0;

        allRecords.forEach(r => {
            if (r.gender === "Male") males++;
            if (r.gender === "Female") females++;

            if (r.educationLevel === "Adult") {
                adults++;
            } else if (r.educationLevel && r.educationLevel !== "Adult") {
                kids++;
            }
        });

        animateStat(statTotal, allRecords.length);
        animateStat(statMale, males);
        animateStat(statFemale, females);
        animateStat(statAdults, adults);
        animateStat(statKids, kids);
    };

    const animateStat = (element, targetValue) => {
        gsap.to(element, {
            innerHTML: targetValue,
            duration: 1.5,
            snap: { innerHTML: 1 },
            ease: "power2.out"
        });
    };

    // ==========================================================================
    // EVENT LISTENERS
    // ==========================================================================
    searchInput.addEventListener('input', applyFilters);
    filterGender.addEventListener('change', applyFilters);
    filterEducation.addEventListener('change', applyFilters);
    filterCourse.addEventListener('change', applyFilters);

    clearFiltersBtn.addEventListener('click', () => {
        searchInput.value = '';
        filterGender.value = 'All';
        filterEducation.value = 'All';
        filterCourse.value = 'All';
        applyFilters();
    });

    refreshBtn.addEventListener('click', () => {
        fetchData(false);
        // Restart the timer
        startAutoRefresh();
    });

    retryBtn.addEventListener('click', () => {
        fetchData(false);
        startAutoRefresh();
    });

    exportCsvBtn.addEventListener('click', () => {
        if (filteredRecords.length === 0) return alert("No records to export.");

        const headers = [
            "Student Name", "Parent Name", "Phone Number", "WhatsApp", "Email",
            "Gender", "Age", "Education Level", "Course", "Date", "Time"
        ];

        let csvContent = "data:text/csv;charset=utf-8,";
        csvContent += headers.join(",") + "\n";

        filteredRecords.forEach(row => {
            const rowArr = [
                row.studentName, row.parentName, row.phoneNumber, row.whatsappNumber,
                row.email, row.gender, row.age, row.educationLevel, row.courseSelection,
                row.submissionDate, row.submissionTime
            ];

            const escapedRowArr = rowArr.map(val => {
                let strVal = val ? val.toString() : "";
                // Escape quotes inside value
                strVal = strVal.replace(/"/g, '""');
                // Wrap in quotes if it contains comma or newline
                if (strVal.search(/("|,|\n)/g) >= 0) {
                    strVal = `"${strVal}"`;
                }
                return strVal;
            });
            csvContent += escapedRowArr.join(",") + "\n";
        });

        const downloadAnchorNode = document.createElement('a');
        downloadAnchorNode.setAttribute("href", encodeURI(csvContent));
        downloadAnchorNode.setAttribute("download", "student-records.csv");
        document.body.appendChild(downloadAnchorNode);
        downloadAnchorNode.click();
        downloadAnchorNode.remove();
    });

    // ==========================================================================
    // UI STATE MANAGERS
    // ==========================================================================
    const showLoadingState = () => {
        hideAllStates();
        loadingState.style.display = 'flex';
    };

    const showErrorState = () => {
        hideAllStates();
        errorState.style.display = 'flex';
    };

    const hideAllStates = () => {
        loadingState.style.display = 'none';
        errorState.style.display = 'none';
        emptyState.style.display = 'none';
        tableEl.style.display = 'none';
        pagination.style.display = 'none';
    };

    // ==========================================================================
    // GSAP ANIMATIONS
    // ==========================================================================
    const animatePageLoad = () => {
        const tl = gsap.timeline();

        tl.to('.stat-card', {
            y: 0,
            opacity: 1,
            duration: 0.8,
            stagger: 0.1,
            ease: "back.out(1.5)"
        })
            .to('.dashboard-toolbar', {
                y: 0,
                opacity: 1,
                duration: 0.8,
                ease: "power2.out"
            }, "-=0.6")
            .to('.grid-container', {
                y: 0,
                opacity: 1,
                duration: 0.8,
                ease: "power2.out"
            }, "-=0.6");
    };

    // Run Initialization
    init();
});
