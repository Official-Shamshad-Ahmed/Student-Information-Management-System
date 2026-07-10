// Variable tracking what mode the user selected on landing
let selectedRole = "";

// Wait for the HTML elements to load fully before executing setups
document.addEventListener("DOMContentLoaded", async () => {
    // 1. Auto-login check on page refresh: Ask Supabase if an active session exists
    const { data: { session } } = await window.supabaseClient.auth.getSession();

    setTimeout(async () => {
        if (session) {
            const user = session.user;

            // Fetch role, name, AND grab everything from student_details table instantly!
            const { data, error } = await window.supabaseClient
                .from('user_roles')
                .select(`
                    role, 
                    name,
                    student_details (
                        branch,
                        semester,
                        course_name,
                        course_type,
                        phone_number,
                        address
                    )
                `)
                .eq('id', user.id)
                .single();

            if (!error && data) {
                selectedRole = data.role;
                // Safely route passing along email, name, and nested student details block
                routeToDashboard(user.email, data.name, data.student_details);
                return; 
            }
        }
        // No session found? Show the landing view as normal
        switchView("landing-page");
    }, 1500);

    // 2. Attach login handler
    const authForm = document.getElementById("auth-form");
    if (authForm) {
        authForm.addEventListener("submit", handleLogin);
    }
});

// Helper function to handle routing UI and mapping data to screen fields
function routeToDashboard(email, fullName, details) {
    if (selectedRole === 'student') {
        document.getElementById("student-email").innerText = email;

        const nameDisplay = document.getElementById("student-name-display");
        if (nameDisplay) {
            nameDisplay.innerText = fullName || "Student User";
        }

        // --- Map Dynamic Student Details Table UI Values ---
        if (details) {
            if (document.getElementById("student-branch-display"))  document.getElementById("student-branch-display").innerText = details.branch || "N/A";
            if (document.getElementById("student-sem-display"))     document.getElementById("student-sem-display").innerText = `Semester ${details.semester}` || "N/A";
            if (document.getElementById("student-course-display"))  document.getElementById("student-course-display").innerText = details.course_name || "N/A";
            if (document.getElementById("student-type-display"))    document.getElementById("student-type-display").innerText = details.course_type || "N/A";
            if (document.getElementById("student-phone-display"))   document.getElementById("student-phone-display").innerText = details.phone_number || "N/A";
            if (document.getElementById("student-address-display")) document.getElementById("student-address-display").innerText = details.address || "N/A";
        }

        // Map specific emails to safe filenames
        let imageName = email === "student#@mail.com" ? "student-hash" : email.split('@')[0];
        const studentImg = document.getElementById("student-img");
        if (studentImg) {
            studentImg.src = `images/${imageName}.png`;
            studentImg.onerror = function () {
                this.style.display = 'none'; // Clean default action if image doesn't exist
            };
        }

        switchView("student-dashboard");
    }
    else if (selectedRole === 'faculty') {
        const facultyEmailElem = document.getElementById("faculty-email");
        if (facultyEmailElem) {
            facultyEmailElem.innerText = email;
        }

        const facultyNameDisplay = document.getElementById("faculty-name-display");
        if (facultyNameDisplay) {
            facultyNameDisplay.innerText = fullName || "Faculty User";
        }

        switchView("faculty-dashboard");
    }
}

// Helper function that switches views cleanly
function switchView(viewId) {
    document.querySelectorAll('.page-view').forEach(view => {
        view.classList.remove('active-view');
    });

    const targetView = document.getElementById(viewId);
    if (targetView) {
        targetView.classList.add('active-view');
    }
}

// Fired when choosing a portal type on the landing page
async function showLogin(role) {
    selectedRole = role;

    const { data: { session } } = await window.supabaseClient.auth.getSession();

    if (session) {
        const { data, error } = await window.supabaseClient
            .from('user_roles')
            .select(`
                role, 
                name,
                student_details (
                    branch,
                    semester,
                    course_name,
                    course_type,
                    phone_number,
                    address
                )
            `)
            .eq('id', session.user.id)
            .single();

        if (!error && data && data.role === selectedRole) {
            routeToDashboard(session.user.email, data.name, data.student_details);
            return;
        }
    }

    const loginTitle = document.getElementById("login-title");
    if (loginTitle) {
        loginTitle.innerText = `${role.charAt(0).toUpperCase() + role.slice(1)} Portal Login`;
    }
    switchView("login-page");
}

function showLanding() {
    switchView("landing-page");
}

async function logout() {
    await window.supabaseClient.auth.signOut();
    switchView("loader-screen");
    setTimeout(() => {
        switchView("landing-page");
    }, 1000);
}

// Official Login Form Submissions System Engine
async function handleLogin(e) {
    e.preventDefault();

    const emailInput = document.getElementById("email").value.trim();
    const passwordInput = document.getElementById("password").value;
    const submitBtn = e.target.querySelector('.btn-submit');

    submitBtn.innerText = "Authenticating...";
    submitBtn.disabled = true;

    try {
        const { data: authData, error: authError } = await window.supabaseClient.auth.signInWithPassword({
            email: emailInput,
            password: passwordInput,
        });

        if (authError) throw authError;

        // Fetch role, name, AND grab everything from student_details table relational structure
        const { data: roleData, error: roleError } = await window.supabaseClient
            .from('user_roles')
            .select(`
                role, 
                name,
                student_details (
                    branch,
                    semester,
                    course_name,
                    course_type,
                    phone_number,
                    address
                )
            `)
            .eq('id', authData.user.id)
            .single();

        if (roleError || !roleData) {
            throw new Error("Your account credentials exist, but no portal role is mapped to it.");
        }

        if (roleData.role !== selectedRole) {
            throw new Error(`Access Denied: This account is registered as a ${roleData.role}, not ${selectedRole}.`);
        }

        // Pass authentication metadata down cleanly to initialize dashboard elements
        routeToDashboard(authData.user.email, roleData.name, roleData.student_details);
        e.target.reset();

    }
    catch (err) {
        alert(`❌ Login Error: ${err.message}`);
        await window.supabaseClient.auth.signOut();
    }
    finally {
        submitBtn.innerText = "Sign In";
        submitBtn.disabled = false;
    }
}