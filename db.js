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


