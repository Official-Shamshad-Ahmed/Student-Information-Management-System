const SUPABASE_URL = "YOUR_SUPABASE_URL_PLACEHOLDER";
const SUPABASE_KEY = "YOUR_SUPABASE_KEY_PLACEHOLDER";

window.supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

async function checkConnection() {
    try {
        const { data, error } = await supabaseClient.from('user_roles').select('*').limit(1);
        
        if (error) {
            console.error("❌ Supabase Connection Error:", error.message);
        } else {
            console.log("✅ Supabase is successfully connected!");
        }
    } catch (err) {
        console.error("❌ Network or Setup Error:", err);
    }
}

checkConnection();


//<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
//<script src="db.js"></script>
//<script src="page-logic.js"></script> ```


// Keep your file structure simple and clean:
// * `index.html` (The Login / Welcome page)
// * `student-dashboard.html` (For students to see attendance/grades)
// * `faculty-dashboard.html` (For teachers to mark attendance/grades)
// * `admin-dashboard.html` (To add new students/faculty)

// ### Question 1: "How are you handling user authentication without a backend server?"
// * **Your Answer:** *"I am using Supabase's Client SDK. When a user logs in via `supabase.auth.signInWithPassword()`,
//  Supabase securely authenticates them and stores an access token directly in the browser's LocalStorage/SessionStorage. 
// The SDK automatically handles sending that token with every data request to verify who is logged in."*

// Question 3: "If someone copies the URL to admin-dashboard.html, can't they just access it without logging in?"
// Your Answer: "No, because at the very top of my admin-dashboard.js file, 
// I run a check using supabase.auth.getSession(). If there is no active session, 
// or if the logged-in user's role in the database isn't 'Admin', 
// the script immediately runs window.location.href = 'index.html' to kick them back to the login page before the page content populates."